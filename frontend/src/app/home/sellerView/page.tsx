"use client";

import { useState, useEffect } from "react";
import {
    logout,
    getCurrentUserAuctions,
    getCurrentUserInfo,
} from "@/apiClient";
import { useRouter } from "next/navigation";
import BeforeStartAuctionCard from "@/components/BeforeStartAuction";
import OngoingAuctionCard from "@/components/OngoingAuction";
import FinishedAuctionCard from "@/components/EndedAuction";
import { Auction } from "@/components/types";
import { Toaster, toast } from "react-hot-toast";

export default function SellerView() {
    const [username, setUsername] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            try{
                const userInfo = await getCurrentUserInfo();
                if (userInfo.info.username) { 
                    setUsername(userInfo.info.username);
                }
                else{
                    setUsername("Guest");
                }
            }
            catch(error){
                toast.error("⚠️ Warning: You must sign in first!", {
                    duration: 4000,
                    });
                router.push("/") 
                setUsername("Guest");
            }
        })();
    }, []);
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
        accentRed: "#88463fff",
    };

    const [auctions, setAuctions] = useState<Auction[]>([]);
    const [loading, setLoading] = useState(true);

    const handleLogout = async () => {
        await logout();
        router.push("/");
    };

    useEffect(() => {
        const fetchAuctions = async () => {
            try {
                const userAuctions = await getCurrentUserAuctions();
                setAuctions(userAuctions);
            } catch (error) {
                console.error("Failed to fetch auctions:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAuctions();
    }, []);

    const now = new Date().toISOString();

    const notStarted = auctions.filter(
        (a) => {
            return !a.startedAt || a.startedAt > now || (a.numberOfBids === 0 &&  (a.endsAt && a.endsAt > now));
        }
    );

    const ongoing = auctions.filter(
        (a) =>
            a.startedAt &&
            a.endsAt &&
            a.startedAt <= now &&
            a.endsAt > now
            && a.numberOfBids > 0
    );

    const finished = auctions.filter(
        (a) => a.endsAt && a.endsAt <= now
    );

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            <Toaster position="top-center" reverseOrder={false} />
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
                        onClick={() => router.push("/home/sellerView/messages")}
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
                        onClick={() => router.push("/home/buyerView")}
                    >
                        Buyer View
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

            {/* Add Auction Button */}
            <div className="flex justify-center mb-6">
                <button
                    className="px-6 py-3 rounded-lg font-semibold transition cursor-pointer"
                    style={{
                        backgroundColor: colors.oliveDark,
                        color: colors.offWhite,
                    }}
                    onClick={() => router.push("/home/sellerView/newAuction")}
                >
                    Add New Auction
                </button>
            </div>

            {/* Auction Board */}
            <div
                className="mx-auto w-[95%] max-w-[1200px] p-6 rounded-2xl shadow-lg flex flex-col gap-6"
                style={{ backgroundColor: colors.tanLight }}
            >
                {loading && (
                    <p className="text-center text-[#88463fff] font-semibold">
                        Loading auctions...
                    </p>
                )}

                {!loading && (
                    <>
                        <h2
                            className="text-2xl font-bold"
                            style={{ color: colors.dark }}
                        >
                            Not Started or No Bids Yet
                        </h2>
                        {notStarted.length === 0 && (
                            <p className="text-[#88463fff] font-semibold">
                                No auctions yet.
                            </p>
                        )}
                        {notStarted.map((a) => (
                            <BeforeStartAuctionCard
                                key={a.itemID}
                                auction={a}
                            />
                        ))}

                        <h2
                            className="text-2xl font-bold mt-6"
                            style={{ color: colors.dark }}
                        >
                            Ongoing
                        </h2>
                        {ongoing.length === 0 && (
                            <p className="text-[#88463fff] font-semibold">
                                No ongoing auctions.
                            </p>
                        )}
                        {ongoing.map((a) => (
                            <OngoingAuctionCard key={a.itemID} auction={a} />
                        ))}

                        <h2
                            className="text-2xl font-bold mt-6"
                            style={{ color: colors.dark }}
                        >
                            Finished
                        </h2>
                        {finished.length === 0 && (
                            <p className="text-[#88463fff] font-semibold">
                                No finished auctions.
                            </p>
                        )}
                        {finished.map((a) => (
                            <FinishedAuctionCard key={a.itemID} auction={a} />
                        ))}
                    </>
                )}
            </div>
        </div>
    );
}
