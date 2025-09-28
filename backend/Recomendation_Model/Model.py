from zoneinfo import ZoneInfo
import numpy as np
import psycopg2 as ps
import math
from datetime import datetime

# Interest decays slowly after each tracking event, totally decays after ~200 events
def decay(n, beta=0.02):
    return math.exp(-beta * n)

def SGD(R, K, tol, learning_rate=0.01, max_iter=1000, mask=None):
    N, M = R.shape
    V = np.random.rand(N, K)
    F = np.random.rand(K, M)
    if mask is None:
        mask = (R != 0)
    prev_rmse = float('inf')
    for iteration in range(max_iter):
        pred = V @ F
        E = (R - pred) * mask
        V += learning_rate * (2 * E @ F.T)
        F += learning_rate * (2 * V.T @ E)
        denom = np.sum(mask)
        if denom == 0:
            current_rmse = 0.0
        else:
            current_rmse = math.sqrt(np.sum(E**2) / denom)
        if abs(prev_rmse - current_rmse) < tol:
            break
        prev_rmse = current_rmse
    return V, F, current_rmse

# DB connect
conn = ps.connect(
    database="prisma_db",
    host="localhost",
    user="prisma_user",
    password="prisma_pass",
    port=5432
)
cursor = conn.cursor()
cursor.execute('SELECT "username","trackCounter" FROM "User";')
Users = cursor.fetchall()
cursor.execute('SELECT "itemID" FROM "Auction";')
Auctions = cursor.fetchall() 
UserCount = len(Users)
total_auctions = len(Auctions)
R = np.zeros((UserCount, total_auctions))
user_mapping = {username: idx for idx, (username, _) in enumerate(Users)}
auction_mapping = {auction_id: idx for idx, (auction_id,) in enumerate(Auctions)}
rev_auction_mapping = {idx: auction_id for auction_id, idx in auction_mapping.items()}

# Fill R with interactions
for username, trackCount in Users:
    i = user_mapping[username]

    # --- BIDS: user highest per auction + bid track
    cursor.execute('''
        SELECT "auctionId", MAX("amount") as user_max_bid, MAX("trackId") as bid_track
        FROM "Bid"
        WHERE "userID" = %s
        GROUP BY "auctionId";
    ''', (username,))
    user_bids = cursor.fetchall()  # (auctionId, user_max_bid, bid_track)

    auction_ids = [row[0] for row in user_bids]
    current_highest = {}
    if auction_ids:
        cursor.execute('SELECT "itemID", "currently" FROM "Auction" WHERE "itemID" = ANY(%s);', (auction_ids,))
        for auction_id, currently in cursor.fetchall():
            current_highest[auction_id] = currently

    for auctionId, user_max_bid, bid_track in user_bids:
        j = auction_mapping[auctionId]
        curr = current_highest.get(auctionId)
        try:
            curr_f = float(curr) if curr is not None else None
        except Exception:
            curr_f = None
        if curr_f and curr_f > 0:
            bid_norm = float(user_max_bid) / curr_f
        else:
            bid_norm = 0.0
        n = max(0, trackCount - int(bid_track) if bid_track is not None else 0)
        R[i][j] += 0.3 * bid_norm * decay(n)

    # --- BOOKMARKS (with trackId)
    cursor.execute('SELECT "auctionId", "trackId" FROM "Bookmark" WHERE "userId" = %s;', (username,))
    bookmarks = cursor.fetchall()
    for auctionId, bk_track in bookmarks:
        j = auction_mapping[auctionId]
        n = max(0, trackCount - int(bk_track) if bk_track is not None else 0)
        R[i][j] += 0.15 * decay(n)

    # --- VISITS (latest track per auction)
    cursor.execute('''
        SELECT "auctionId", MAX("trackId") as latest_track
        FROM "Visit"
        WHERE "userId" = %s
        GROUP BY "auctionId";
    ''', (username,))
    latest_visits = cursor.fetchall()
    for auctionId, latest_track in latest_visits:
        j = auction_mapping[auctionId]
        n = max(0, trackCount - int(latest_track) if latest_track is not None else 0)
        R[i][j] += 0.05 * decay(n)

    # --- BUYER RATINGS (given by this user) — do NOT decay
    cursor.execute('''
        SELECT a."auctionerId", a."itemID", b."score"
        FROM "Auction" a
        LEFT JOIN "BuyerRating" b
        ON b."raterId" = %s AND b."rateeId" = a."auctionerId"
        WHERE a."winnerId" = %s;
    ''', (username, username))
    for auctionerId, itemId, score in cursor.fetchall():
        if score is None:
            score = 3  # default score if no rating exists
        score_f = float(score)
        j = auction_mapping[itemId]
        R[i][j] += 0.5 * (score_f / 5.0)

# Factorize
V, F, rmse = SGD(R, 20, 1e-5)
print(f"RMSE after SGD: {rmse}")

now = datetime.now(ZoneInfo("Europe/Athens"))

# Get indices of active auctions
cursor.execute('''
    SELECT "itemID"
    FROM "Auction"
    WHERE "startedAt" <= %s AND ("endsAt" IS NULL OR "endsAt" > %s)
''', (now, now))

active_auction_ids = set(row[0] for row in cursor.fetchall())
active_indices = [i for i, item_id in rev_auction_mapping.items() if item_id in active_auction_ids]

# Average top-10 for new users
V_average = np.mean(V, axis=0)
R_average = V_average @ F

# Keep only active auctions
R_average_filtered = np.zeros_like(R_average)
R_average_filtered[active_indices] = R_average[active_indices]

top10_indices = np.argsort(R_average_filtered)[::-1][:10]
Average_top10_ids = [rev_auction_mapping[i] for i in top10_indices]

cursor.execute('''
    INSERT INTO "AverageRecomendations" ("topRecomendations", "topAverageRecommendations")
    VALUES (1, %s)
    ON CONFLICT ("topRecomendations")
    DO UPDATE SET "topAverageRecommendations" = EXCLUDED."topAverageRecommendations";
''', (Average_top10_ids,))
conn.commit()

# Per-user top-10 recommendations (active auctions only)
for username, trackCount in Users:
    i = user_mapping[username]
    if trackCount < 5:
        user_top10_list = Average_top10_ids
    else:
        Ratings = V[i, :] @ F

        # Filter only active auctions
        Ratings_filtered = np.zeros_like(Ratings)
        Ratings_filtered[active_indices] = Ratings[active_indices]

        sorted_idx = np.argsort(Ratings_filtered)[::-1]
        top10_raw = []
        z = 0
        while len(top10_raw) < 10 and z < len(sorted_idx):
            idx = sorted_idx[z]
            # only recommend items the user hasn't interacted with
            if R[i, idx] == 0 and idx in active_indices:
                top10_raw.append(rev_auction_mapping[idx])
            z += 1
        user_top10_list = top10_raw

    cursor.execute('''
        UPDATE "User"
        SET "topRecommendations" = %s
        WHERE "username" = %s;
    ''', (user_top10_list, username))

conn.commit()
cursor.close()
conn.close()