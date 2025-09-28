"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Auction {
  itemID: string;
  name: string;
  buyPrice: string | null;
  firstBid: string;
  numberOfBids: number;
  endsAt: string;
}

interface Bookmark {
  bookmarkId: number;
  auction: Auction;
}

export default function BookmarkedAuctionsPage() {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const colors = {
    dark: "#333030",
    tanLight: "#d8ceae",
    offWhite: "#f0f0e4",
    bookmarkHighlight: "#ffe4b5",
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          "https://localhost:3333/api/auction/bookmarks",
          {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data = await res.json();
        setBookmarks(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch bookmarks");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const format24Hour = (isoDate: string) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  if (loading)
    return (
      <div
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: colors.dark }}
      >
        <p style={{ color: colors.offWhite }}>Loading bookmarks...</p>
      </div>
    );

  if (error)
    return (
      <div
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: colors.dark }}
      >
        <p style={{ color: colors.offWhite }}>Error: {error}</p>
      </div>
    );

  return (
    <div
      className="p-6 min-h-screen"
      style={{ backgroundColor: colors.dark }}
    >
      <h1 className="text-3xl font-bold mb-6" style={{ color: colors.offWhite }}>
        Your Bookmarked Auctions
      </h1>

      {bookmarks.length === 0 ? (
        <p style={{ color: colors.offWhite }}>No bookmarks found.</p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookmarks.map((bookmark) => {
            const auction = bookmark.auction;
            return (
              <li
                key={bookmark.bookmarkId}
                onClick={() =>
                  router.push(`/home/buyerView/auction/${auction.itemID}`)
                }
                className="p-4 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
                style={{ backgroundColor: colors.tanLight }}
              >
                <h2 className="text-xl font-semibold mb-2">{auction.name}</h2>
                <p className="mb-1" style={{ color: "black" }}>
                  First Bid: ${auction.firstBid}
                </p>
                {auction.buyPrice && (
                  <p className="mb-1" style={{ color: "black" }}>
                    Buy Price: ${auction.buyPrice}
                  </p>
                )}
                <p className="mb-1" style={{ color: "black" }}>
                  Bids: {auction.numberOfBids}
                </p>
                <p className="text-sm" style={{ color: "black" }}>
                  Ends At: {format24Hour(auction.endsAt)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
