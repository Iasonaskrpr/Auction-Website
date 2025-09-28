"use client";

import { useState, useEffect } from "react";
import {
    logout,
    getCurrentUserInfo,
    searchAuctions,
    getBookmarks,
    getRecommendations,
} from "@/apiClient";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const MapClient = dynamic(() => import("@/components/MapClient"), {
    ssr: false,
});

export default function BuyerView() {
    const [isGuest, setIsGuest] = useState<boolean>(true);
    const [username, setUsername] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

    useEffect(() => {
        if (!isGuest) {
            (async () => {
                try {
                    const bookmarks = await getBookmarks();
                    const bookmarkedIds = bookmarks.map(
                        (b: any) => b.auctionId
                    );
                    setBookmarkedIds(bookmarkedIds);
                } catch (err) {
                    console.error("Failed to fetch bookmarks:", err);
                }
            })();
        }
    }, [isGuest]);

    const [formData, setFormData] = useState({
        q: "",
        category: "",
        lat: null as number | null,
        lon: null as number | null,
        radiusKm: 5,
        priceMin: "",
        priceMax: "",
        useLocation: false,
    });

    const router = useRouter();

    const colors = {
        dark: "#333030",
        deepPurple: "#423d4d",
        blueGray: "#4d5966",
        oliveDark: "#667f59",
        oliveLight: "#88985b",
        tanDark: "#b3b37e",
        tanLight: "#d8ceae",
        offWhite: "#f0f0e4",
        bookmarkHighlight: "#ffe4b5", // lighter color for bookmarked items
    };

    useEffect(() => {
        (async () => {
            try {
                const userInfo = await getCurrentUserInfo();
                setUsername(userInfo.info.username);
                setIsGuest(false);
            } catch (error) {
                setUsername("Guest");
                setIsGuest(true);
            }
        })();
    }, []);

    const handleLogout = async () => {
        if (isGuest) {
            router.push("/");
            return;
        }
        await logout();
        router.push("/");
    };

    const [recommendations, setRecommendations] = useState<any[]>([]);

    useEffect(() => {
        if (!isGuest) {
            (async () => {
                try {
                    const recs = await getRecommendations();
                    setRecommendations(recs);
                } catch (err) {
                    console.error("Failed to fetch recommendations:", err);
                }
            })();
        }
    }, [isGuest, username]);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type, checked } = e.target as HTMLInputElement;
        if (name === "lat" || name === "lon" || name === "radiusKm") {
            setFormData((prev) => ({
                ...prev,
                [name]: value === "" ? null : Number(value),
            }));
        } else if (name === "useLocation") {
            setFormData((prev) => ({ ...prev, useLocation: checked }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSearch = async () => {
        if (
            formData.q.trim() === "" &&
            formData.category === "" &&
            (!formData.useLocation ||
                (formData.lat === null && formData.lon === null)) &&
            formData.priceMin.trim() === "" &&
            formData.priceMax.trim() === ""
        ) {
            alert("Please enter a search term or select a filter");
            return;
        }
        try {
            setLoading(true);
            const results = await searchAuctions({
                q: formData.q || undefined,
                category: formData.category || undefined,
                lat:
                    formData.useLocation && formData.lat !== null
                        ? formData.lat
                        : undefined,
                lon:
                    formData.useLocation && formData.lon !== null
                        ? formData.lon
                        : undefined,
                radiusKm:
                    formData.useLocation && formData.radiusKm !== null
                        ? formData.radiusKm
                        : undefined,
                priceMin: formData.priceMin
                    ? parseFloat(formData.priceMin)
                    : undefined,
                priceMax: formData.priceMax
                    ? parseFloat(formData.priceMax)
                    : undefined,
            });
            setSearchResults(results);
        } catch (err) {
            console.error("Failed to search auctions:", err);
            alert("Search failed");
        } finally {
            setLoading(false);
        }
    };

    // Sort results: bookmarked first
    const sortedResults = [...searchResults]
        .filter((a) => a.auctionerId !== username)
        .sort((a, b) => {
            const aBookmarked = bookmarkedIds.includes(a.itemID) ? 1 : 0;
            const bBookmarked = bookmarkedIds.includes(b.itemID) ? 1 : 0;
            return bBookmarked - aBookmarked;
        });

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 sm:gap-0">
                <div className="text-[#333030] text-2xl font-bold hidden sm:block">
                    Welcome, {username}!
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-4">
                    {isGuest ? null : (
                        <div className="flex flex-wrap gap-2 sm:gap-4">
                            <div
                                className="px-4 py-2 rounded-lg shadow font-semibold cursor-pointer"
                                style={{ backgroundColor: colors.deepPurple}}
                                onClick={() =>
                                    router.push("/home/buyerView/bookmarks")
                                }
                            >
                                Bookmarks
                            </div>
                            <div
                                className="px-4 py-2 rounded-lg shadow font-semibold cursor-pointer"
                                style={{ backgroundColor: colors.tanDark }}
                                onClick={() =>
                                    router.push("/home/buyerView/messages")
                                }
                            >
                                Messages
                            </div>

                            <button
                                className="px-4 py-2 rounded-lg font-semibold cursor-pointer"
                                style={{
                                    backgroundColor: colors.oliveLight,
                                    color: colors.offWhite,
                                }}
                                onClick={() => router.push("/home/sellerView")}
                            >
                                Seller View
                            </button>
                        </div>
                    )}

                    <button
                        className="px-4 py-2 rounded-lg font-semibold cursor-pointer"
                        style={{
                            backgroundColor: colors.blueGray,
                            color: colors.offWhite,
                        }}
                        onClick={handleLogout}
                    >
                        {isGuest ? "Exit" : "Logout"}
                    </button>
                </div>
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-3 gap-6 w-[95%] mx-auto">
                {/* Left side */}
                <div className="col-span-2 flex flex-col gap-4 text-black">
                    {/* Search + Filters */}
                    <div className="flex flex-col gap-3 p-4 rounded-lg shadow bg-[#4d5966]">
                        <input
                            type="text"
                            name="q"
                            placeholder="Search for auctions..."
                            className="px-4 py-2 rounded border"
                            value={formData.q}
                            onChange={handleInputChange}
                        />

                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="border p-2 rounded text-black"
                        >
                            <option value="">Select Category</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="BOOKS">Books</option>
                            <option value="COLLECTIBLES">Collectibles</option>
                            <option value="FASHION">Fashion</option>
                            <option value="OTHER">Other</option>
                        </select>

                        {/* Radius slider + checkbox */}
                        <div className="flex items-center gap-2">
                            <label className="text-white">Radius:</label>
                            <input
                                type="range"
                                min="1"
                                max="100"
                                step="1"
                                name="radiusKm"
                                value={formData.radiusKm || 5}
                                onChange={handleInputChange}
                                disabled={!formData.useLocation}
                            />
                            <span className="text-white">
                                {formData.radiusKm || 5} km
                            </span>
                            <label className="text-white flex items-center gap-1">
                                <input
                                    type="checkbox"
                                    name="useLocation"
                                    checked={formData.useLocation}
                                    onChange={handleInputChange}
                                />
                                Use location
                            </label>
                        </div>

                        {/* Price range */}
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                name="priceMin"
                                placeholder="Min Price"
                                className="p-2 border rounded"
                                value={formData.priceMin}
                                onChange={handleInputChange}
                            />
                            <input
                                type="number"
                                name="priceMax"
                                placeholder="Max Price"
                                className="p-2 border rounded"
                                value={formData.priceMax}
                                onChange={handleInputChange}
                            />
                        </div>

                        <button
                            className="px-4 py-2 rounded-lg font-semibold shadow"
                            style={{
                                backgroundColor: colors.oliveDark,
                                color: colors.offWhite,
                            }}
                            onClick={handleSearch}
                        >
                            {loading ? "Searching..." : "Search"}
                        </button>
                    </div>

                    {/* Auction Results */}
                    <div
                        className="rounded-xl shadow-md p-6 h-[60vh] overflow-y-auto"
                        style={{
                            backgroundColor: colors.tanLight,
                            color: colors.blueGray,
                        }}
                    >
                        {loading ? (
                            <p className="text-center">Loading...</p>
                        ) : sortedResults.length === 0 ? (
                            <p className="text-center">No results yet</p>
                        ) : (
                            sortedResults.map((auction) => {
                                const isBookmarked = bookmarkedIds.includes(
                                    auction.itemID
                                );
                                console.log(
                                    `Auction ${auction.itemID} bookmarked: ${isBookmarked}`
                                );
                                return (
                                    <div
                                        key={auction.itemID}
                                        className="mb-4 p-4 rounded-lg shadow hover:shadow-lg cursor-pointer"
                                        style={{
                                            backgroundColor: isBookmarked
                                                ? colors.bookmarkHighlight
                                                : "white",
                                        }}
                                        onClick={() =>
                                            router.push(
                                                `buyerView/auction/${auction.itemID}`
                                            )
                                        }
                                    >
                                        <h3 className="font-bold text-lg mb-1">
                                            {auction.name}
                                        </h3>
                                        <p className="text-sm text-gray-700">
                                            {auction.description}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right side → Map */}
                <div className="flex flex-col gap-4">
                    <div className="rounded-xl shadow-md overflow-hidden h-[60vh]">
                        <MapClient
                            formData={formData}
                            setFormData={setFormData}
                        />
                    </div>
                    <div className="text-sm text-gray-600 bg-white p-2 rounded-lg shadow overflow-y-auto h-[calc(60vh-8px)]">
                        <h3 className="font-bold mb-2">Recommendations</h3>
                        {recommendations.length === 0 ? (
                            <p>No recommendations yet</p>
                        ) : (
                            recommendations.map((rec) => (
                                <div
                                    key={rec.itemID}
                                    className="mb-2 p-2 rounded shadow cursor-pointer hover:bg-gray-100"
                                    onClick={() =>
                                        router.push(
                                            `buyerView/auction/${rec.itemID}`
                                        )
                                    }
                                >
                                    <p className="font-semibold">{rec.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {rec.description}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
