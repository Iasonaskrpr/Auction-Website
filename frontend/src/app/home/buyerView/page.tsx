"use client";

import { useState, useEffect } from "react";
import { logout, getCurrentUserInfo, searchAuctions } from "@/apiClient";
import { useRouter } from "next/navigation";

export default function BuyerView() {
    const [username, setUsername] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        (async () => {
            const userInfo = await getCurrentUserInfo();
            if (userInfo.info.username) {
                setUsername(userInfo.info.username);
            }
        })();
    }, []);

    const [formData, setFormData] = useState({
        q: "",
        category: "",
        lat: "",
        lon: "",
        radiusKm: "",
        priceMin: "",
        priceMax: "",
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

    };

    /* Logout Handler */
    const handleLogout = async () => {
        await logout();
        router.push("/");
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSearch = async () => {
        /* All should not be empty */
        if (formData.q.trim() === "" && formData.category === "" &&
            formData.lat.trim() === "" && formData.lon.trim() === "" &&
            formData.radiusKm.trim() === "" && formData.priceMin.trim() === "" &&
            formData.priceMax.trim() === "") {
            alert("Please enter a search term or select a filter");
            return;
        }

        try {
            setLoading(true);
            const results = await searchAuctions({
                q: formData.q || undefined,
                category: formData.category || undefined,
                Locationlat: formData.lat ? parseFloat(formData.lat) : undefined,
                Locationlon: formData.lon ? parseFloat(formData.lon) : undefined,
                radiusKm: formData.radiusKm
                    ? parseFloat(formData.radiusKm)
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

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 sm:gap-0">
                {/* Optional greeting for larger screens only */}
                <div className="text-[#333030] text-2xl font-bold text-center sm:text-left text-dark hidden sm:block">
                    Welcome, {username}!
                </div>

                <div className="flex flex-wrap justify-center sm:flex-row items-center gap-2 sm:gap-4 w-full sm:w-auto">
                    {/* Messages */}
                    <div
                        className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg shadow font-semibold"
                        style={{ backgroundColor: colors.tanDark }}
                        onClick={() => alert("Open Messages")}
                    >
                        Messages
                    </div>

                    {/* Change to Buyer */}
                    <button
                        className="px-4 py-2 rounded-lg font-semibold transition cursor-pointer"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onClick={() => router.push("/home/sellerView")}
                    >
                        Seller View
                    </button>

                    {/* Logout */}
                    <button
                        className="px-4 py-2 rounded-lg font-semibold transition cursor-pointer"
                        style={{
                            backgroundColor: colors.blueGray,
                            color: colors.offWhite,
                        }}
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-3 gap-6 w-[95%] mx-auto">
                {/* Left side (Search + Auction Box) */}
                <div className="col-span-2 flex flex-col gap-4 text-black">
                    {/* Search + Filters */}
                    <div className="flex flex-col gap-3 p-4 rounded-lg shadow bg-[#4d5966]">
                        {/* Search bar */}
                        <input
                            type="text"
                            name="q"
                            placeholder="Search for auctions..."
                            className="px-4 py-2 rounded border"
                            value={formData.q}
                            onChange={handleInputChange}
                        />

                        {/* Category */}
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="border p-2 rounded text-[black]"
                        >
                            <option value="">Select Category</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="BOOKS">Books</option>
                            <option value="COLLECTIBLES">Collectibles</option>
                            <option value="FASHION">Fashion</option>
                            <option value="OTHER">Other</option>
                        </select>

                        {/* Location + Radius */}
                        <div className="grid grid-cols-3 gap-2">
                            <input
                                type="number"
                                name="lat"
                                placeholder="Latitude"
                                className="p-2 border rounded"
                                value={formData.lat}
                                onChange={handleInputChange}
                            />
                            <input
                                type="number"
                                name="lon"
                                placeholder="Longitude"
                                className="p-2 border rounded"
                                value={formData.lon}
                                onChange={handleInputChange}
                            />
                            <input
                                type="number"
                                name="radiusKm"
                                placeholder="Radius (km)"
                                className="p-2 border rounded"
                                value={formData.radiusKm}
                                onChange={handleInputChange}
                            />
                        </div>

                        {/* Price Range */}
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

                    {/* Auction Search Results */}
                    <div
                        className="rounded-xl shadow-md p-6 h-[60vh] overflow-y-auto"
                        style={{
                            backgroundColor: colors.tanLight,
                            color: colors.blueGray,
                        }}
                    >
                        <div className="overflow-y-auto h-[60vh]">
                            {loading ? (
                                <p className="text-center text-lg font-medium text-gray-700">
                                    Loading...
                                </p>
                            ) : searchResults.filter(
                                  (a) => a.auctionerId !== username
                              ).length === 0 ? (
                                <p className="text-center text-lg font-medium text-gray-700">
                                    No results yet
                                </p>
                            ) : (
                                searchResults
                                    .filter(
                                        (auction) =>
                                            auction.auctionerId !== username
                                    ) // exclude user's own auctions
                                    .map((auction) => (
                                        <div
                                            key={auction.itemID}
                                            className="mb-4 p-4 rounded-lg shadow bg-white hover:shadow-lg transition cursor-pointer"
                                            onClick={() => router.push(`buyerView/auction/${auction.itemID}`)}
                                        >
                                            <h3 className="font-bold text-lg mb-1">
                                                {auction.name}
                                            </h3>
                                            <p className="text-sm text-gray-700 mb-1">
                                                {auction.description}
                                            </p>
                                            <p className="text-sm text-gray-600 mb-1">
                                                <strong>Category:</strong>{" "}
                                                {auction.category} —{" "}
                                                {auction.currently ? ( 
                                                    <span className="text-[#667f59] font-semibold">
                                                        <strong>Current Bid:</strong> ${Number(auction.currently).toFixed(2)}
                                                    </span>
                                                ) : (
                                                    <span className="text-[#667f59] font-semibold">
                                                        <strong>Starting Bid:</strong> ${Number(auction.firstBid).toFixed(2)}
                                                
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-sm text-gray-600 mb-1">
                                                <strong>Number of Bids:</strong>{" "}
                                                {auction.numberOfBids}
                                            </p>
                                            <p className="text-sm text-gray-600 mb-1">
                                                <strong>Location:</strong>{" "}
                                                {auction.lat && auction.lon
                                                    ? `Lat: ${auction.lat}, Lon: ${auction.lon}`
                                                    : "Unknown"}
                                            </p>
                                            <p className="text-sm text-gray-600 mb-1">
                                                <strong>Auctioneer:</strong>{" "}
                                                {auction.auctionerId}
                                            </p>
                                            {auction.startedAt &&
                                                auction.endsAt && (
                                                    <p className="text-xs text-gray-500">
                                                        <strong>Starts:</strong>{" "}
                                                        {new Date(
                                                            auction.startedAt
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                hour12: false,
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                                second: "2-digit",
                                                                day: "2-digit",
                                                                month: "2-digit",
                                                                year: "numeric",
                                                            }
                                                        )}{" "}
                                                        — <strong>Ends:</strong>{" "}
                                                        {new Date(
                                                            auction.endsAt
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                hour12: false,
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                                second: "2-digit",
                                                                day: "2-digit",
                                                                month: "2-digit",
                                                                year: "numeric",
                                                            }
                                                        )}
                                                    </p>
                                                )}
                                        </div>
                                    ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right side (Placeholder box) */}
                <div
                    className="rounded-xl shadow-md p-6 h-[60vh]"
                    style={{ backgroundColor: colors.oliveLight }}
                >
                    {/* Reserved for future content */}
                </div>
            </div>
        </div>
    );
}
