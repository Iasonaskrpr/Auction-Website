"use client";

import { useState } from "react";
import AuctionItem from "../../../components/AuctionItem";
import { logout } from "@/authClient";
import { useRouter } from "next/navigation";

export default function SellerView() {
    const username = "SellerUser"; // Replace with real username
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
                        className="px-4 py-2 rounded-lg font-semibold transition cursor-pointer"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onClick={() => {
                            router.push("/home/buyerView");
                        }}
                    >
                        Change to Buyer
                    </button>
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

            {/* Add Auction Button */}
            <div className="flex justify-center mb-6">
                <button
                    className="px-6 py-3 rounded-lg font-semibold transition cursor-pointer"
                    style={{
                        backgroundColor: colors.oliveDark,
                        color: colors.offWhite,
                    }}
                    onClick={() => alert("Add New Auction")}
                >
                    Add New Auction
                </button>
            </div>

            {/* Auction Board */}
            <div
                className="mx-auto w-[95%] max-w-[1200px] p-6 rounded-2xl shadow-lg flex flex-col gap-4"
                style={{ backgroundColor: colors.tanLight }}
            ></div>
        </div>
    );
}
