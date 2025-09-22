"use client";

import { useState } from "react";
import { logout } from "@/authClient";
import { useRouter } from "next/navigation";

export default function BuyerView() {
    const username = "BuyerUser"; // Replace with real username
    const [searchQuery, setSearchQuery] = useState("");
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

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Top Bar */}
            <div className="flex justify-between items-center mb-8">
                <div
                    className="text-2xl font-bold"
                    style={{ color: colors.dark }}
                >
                    Welcome, {username}!
                </div>

                <div className="flex items-center gap-4">
                    <div
                        className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg shadow"
                        style={{ backgroundColor: colors.tanLight }}
                        onClick={() => alert("Open Messages")}
                    >
                        <span className="material-icons">message</span>
                        <span>Messages</span>
                    </div>
                    <button
                        className="px-4 py-2 rounded-lg font-semibold transition"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onClick={() => router.push("/home/sellerView")}
                    >
                        Change to Seller
                    </button>
                    <button
                        className="px-4 py-2 rounded-lg font-semibold transition"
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
                <div className="col-span-2 flex flex-col gap-4">
                    {/* Search Bar + Button */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Search for auctions..."
                            className="flex-1 px-4 py-3 rounded-lg shadow"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                border: `1px solid ${colors.oliveLight}`,
                                backgroundColor: colors.offWhite,
                                color: colors.dark,
                            }}
                        />
                        <button
                            className="px-6 py-3 rounded-lg font-semibold shadow transition cursor-pointer"
                            style={{
                                backgroundColor: colors.oliveDark,
                                color: colors.offWhite,
                            }}
                            onClick={() => {
                                if (searchQuery.trim() === "") {
                                    alert("Please enter a search term");
                                } else {
                                    alert(`Search for: ${searchQuery}`);
                                }
                            }}
                        >
                            Search
                        </button>
                    </div>

                    {/* Auction Search Results Box */}
                    <div
                        className="flex items-center justify-center rounded-xl shadow-md p-6 h-[60vh] text-lg font-medium"
                        style={{
                            backgroundColor: colors.tanLight,
                            color: colors.blueGray,
                        }}
                    >
                        {searchQuery.trim() === ""
                            ? "Search for auction"
                            : `Search for: ${searchQuery}`}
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
