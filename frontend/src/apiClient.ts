

const API_URL = "https://localhost:3333/api";

/**
 * Generic fetch wrapper that handles access token refresh
 */
export async function fetchWithAuth(
    endpoint: string,
    options: RequestInit = {}
) {
    let res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });

    if (res.status === 401) {
        // Try refreshing the access token
        const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        });

        if (!refreshRes.ok) {
                // Refresh failed → remove cookies server-side
                await fetch("https://localhost:3333/api/auth/removeCookies", {
                method: "POST",
                credentials: "include", // ensures cookies are sent
            });
        }

        // Retry original request
        res = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
            },
        });
    }

    if (!res.ok) {
        return res.json().then((err) => {
            throw err;
        });
    }

    return res.json();
}

/* --------------------------------- ME API CALLS ---------------------------------*/

/* Get current user info */
export async function getCurrentUserInfo() {
    return fetchWithAuth("/me/myInfo");
}

/* Get current user auctions */
export async function getCurrentUserAuctions() {
    return fetchWithAuth("/me/myAuctions");
}
/* Recommendations */
export async function getRecommendations() {
    return fetchWithAuth("/me/recommendations");
}


/* --------------------------------- AUTH API CALLS ---------------------------------*/

/* Logout */
export async function logout() {
    return fetchWithAuth("/auth/logout", { method: "POST" });
}

/* Password reset */
export async function resetPassword(identifier: string, password: string) {
    return fetchWithAuth("/auth/local/forgot", {
        method: "PATCH",
        body: JSON.stringify({ identifier, password }),
    });
}

/* --------------------------------- ADMIN API CALLS ---------------------------------*/

/* Get all users */
export async function getUsers() {
    return fetchWithAuth("/admin/users");
}

/* Get all unverified users */
export async function getUnverifiedUsers() {
    return fetchWithAuth("/admin/getUnverifiedUsers");
}

/* Approve specific users */
export async function approveUser(usernames: string[]) {
    return fetchWithAuth("/admin/approveUser", {
        method: "PATCH",
        body: JSON.stringify({ users: usernames }),
    });
}

/* Approve all unverified users */
export async function approveAllUsers() {
    return fetchWithAuth("/admin/approveAll", { method: "PATCH" });
}

/* Delete users */
export async function deleteUsers(usernames: string[]) {
    return fetchWithAuth("/admin/delete", {
        method: "DELETE",
        body: JSON.stringify({ users: usernames }),
    });
}

/* Edit user details */
export async function editUser(user: any) {
    return fetchWithAuth("/admin/editUser", {
        method: "PATCH",
        body: JSON.stringify(user),
    });
}

/* Edit user */
type EditUser = {
    username: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    middleName?: string;
    country?: string;
    phone?: string;
    afm?: string;
    address?: string;
    postcode?: string;
};

/** Edit current user */
export async function editCurrentUser(user: EditUser) {
    return fetchWithAuth("/admin/editUser", {
        method: "PATCH",
        body: JSON.stringify(user),
    });
}

/* Get user Information */
export async function getUserInformation(identifier: string) {
    return fetchWithAuth(`/admin/users/${identifier}`);
}

/* Download xml */
export async function downloadXML() {
    const res = await fetch(`${API_URL}/admin/downloadAuctions`, {
        credentials: "include",
        headers: {
            Accept: "application/xml",
        },
    });

    if (!res.ok) {
        throw new Error("Failed to fetch XML");
    }

    return res.text();  
}

/* --------------------------------- AUCTION API CALLS ---------------------------------*/

type CreateAuction = {
    name: string;
    buyPrice: number;
    firstBid: number;
    lat: number;
    lon: number;
    description: string;
    category: string;
};

/** Create new auction */
export async function createAuction(auction: CreateAuction) {
    return fetchWithAuth("/auction/create", {
        method: "POST",
        body: JSON.stringify(auction),
    });
}

/** Delete auctions */
export async function deleteAuction(auctionId: string) {
    return fetchWithAuth(`/auction/delete`, {
        method: "DELETE",
        body: JSON.stringify({ itemId: auctionId }),
    });
}

/* Edit auctions */
export async function editAuction(
    auctionId: string,
    auctionData: CreateAuction
) {
    return fetchWithAuth(`/auction/edit`, {
        method: "PATCH",
        body: JSON.stringify({ itemId: auctionId, ...auctionData }),
    });
}

/* Start auction */
export async function startAuction(
    auctionId: string,
    startsAt: string,
    endsAt: string
) {
    return fetchWithAuth(`/auction/start`, {
        method: "PATCH",
        body: JSON.stringify({
            itemId: auctionId,
            startTime: startsAt,
            endTime: endsAt,
        }),
    });
}

/* Get auction details */
export async function getAuctionDetails(auctionId: string) {
    return fetchWithAuth(`/auction/getAuction/${auctionId}`);
}

/* Get all auction bids */
export async function getAuctionBids(auctionId: string) {
    return fetchWithAuth(`/auction/Bids/${auctionId}`);
}

/* Search for an auction */
export async function searchAuctions({
    q,
    category,
    lat,
    lon,
    radiusKm,
    priceMin,
    priceMax,
}: {
    q?: string;
    category?: string;
    lat?: number;
    lon?: number;
    radiusKm?: number;
    priceMin?: number;
    priceMax?: number;
}) {
    const params = new URLSearchParams();

    if (q) params.append("q", q);
    if (category) params.append("category", category);
    if (lat) params.append("lat", String(lat));
    if (lon) params.append("lon", String(lon));
    if (radiusKm) params.append("radius", String(radiusKm));
    if (priceMin) params.append("priceMin", String(priceMin));
    if (priceMax) params.append("priceMax", String(priceMax));
    console.log(params.toString());
    return fetchWithAuth(`/auction/search?${params.toString()}`, {
        method: "POST",
    });
}

/* Place a bid */
export async function placeBid(auctionId: string, amount: number) {
    return fetchWithAuth(`/auction/bidOnAuction/${auctionId}`, {
        method: "PATCH",
        body: JSON.stringify({ amount: amount }),
    });
}

/* Bookmarks */
export async function getBookmarks() {
    return fetchWithAuth("/auction/bookmarks");
}

export async function addBookmark(auctionId: string) {
    return fetchWithAuth(`/auction/bookmark/${auctionId}`, {
        method: "POST",
    });
}

export async function removeBookmark(auctionId: string) {
    return fetchWithAuth(`/auction/bookmark/${auctionId}`, {
        method: "DELETE",
    });
}

/* --------------------------------- USER API CALLS ---------------------------------*/

export async function getUser(username: string) {
    return fetchWithAuth(`/user/${username}`);
}

export async function getUserAuctions(username: string) {
    return fetchWithAuth(`/user/auctions/${username}`);
}

export async function getUserSellerRating(username: string) {
    return fetchWithAuth(`/user/ratings/seller/${username}`);
}

export async function getUserBuyerRating(username: string) {
    return fetchWithAuth(`/user/ratings/buyer/${username}`);
}

/* --------------------------------- RATINGS API CALLS ---------------------------------*/

export async function giveSellerRating(score: number, desc: string, rateeId: string) {
    return fetchWithAuth(`/rating/GiveSellerRating/`, {
        method: "POST",
        body: JSON.stringify({ score: score, desc: desc, rateeId: rateeId }),
    });
}

export async function giveBuyerRating(desc: string, score: number, rateeId: string) {
    return fetchWithAuth(`/rating/GiveBuyerRating/`, {
        method: "POST",
        body: JSON.stringify({ score: score, desc: desc, rateeId: rateeId }),
    });
}

/* --------------------------------- MESSAGE API CALLS ---------------------------------*/

export async function sendMessage(title: string, body: string, receiverId: string) {
    return fetchWithAuth(`/messages/SendMessage/`, {
        method: "POST",
        body: JSON.stringify({title: title, body: body, receiverId: receiverId}),
    });
}

export async function getIncomingMessages() {
    return fetchWithAuth(`/messages/getIncoming/`);
}

export async function getMessage(messageId: string) {
    return fetchWithAuth(`/messages/getMessage/${messageId}`);
}

export async function getOutgoingMessages() {
    return fetchWithAuth(`/messages/getOutgoing/`);
}


