"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { getCurrentUserInfo } from "@/apiClient";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import {
    getAuctionDetails,
    getAuctionBids,
    placeBid,
    addBookmark,
    removeBookmark,
    getBookmarks,
} from "@/apiClient";
import { SellerAuction, Bid } from "@/components/types";

// Fix Leaflet marker icon (default won't load in Next.js)
const markerIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

export default function BuyerAuctionFunction() {

    const [isGuest, setIsGuest] = useState(true);
    useEffect(() => {
        const checkUser = async () => {
            try {
                const userInfo = await getCurrentUserInfo();
                setIsGuest(!userInfo);
                if (userInfo) {
                    const bookmarks = await getBookmarks();
                    if (bookmarks.some((b: any) => b.auctionId === auctionId)) {
                        setIsBookmarked(true);
                    }
                    else {
                        setIsBookmarked(false);
                    }
                }
            } catch (error) {
                setIsGuest(true);
            }
        };
        checkUser();
    }, []);

    /* Check if the user is a guest */
    const params = useParams();
    const auctionId = params.auctionId as string;
    const [isBookmarked, setIsBookmarked] = useState(false);
    const handleAddBookmark = async () => {
        try {
            await addBookmark(auctionId);
            setIsBookmarked(true);
        } catch (error) {
            alert("Failed to add bookmark: " + error);
        }
    };
    const handleRemoveBookmark = async () => {
        try {
            await removeBookmark(auctionId);
            setIsBookmarked(false);
        } catch (error) {
            alert("Failed to remove bookmark: " + error);
        }
    };

    const [auctionDetails, setAuctionDetails] = useState<SellerAuction | null>(
        null
    );
    const [bids, setBids] = useState<Bid[]>([]);
    const [bidAmount, setBidAmount] = useState<string>("");
    const [loading, setLoading] = useState(false);

    const colors = {
        dark: "#333030",
        oliveDark: "#667f59",
        oliveLight: "#88985b",
        offWhite: "#f0f0e4",
        accentRed: "#7c1616ff",
        accentGreen: "#3c8d4d",
        winner: "#e2c750ff",
    };

    useEffect(() => {
        const fetchAuctionDetails = async () => {
            try {
                const details = await getAuctionDetails(auctionId);
                setAuctionDetails(details);
            } catch (error) {
                alert("Failed to fetch auction details: " + error);
            }
        };

        fetchAuctionDetails();
    }, [auctionId]);

    useEffect(() => {
        const fetchBids = async () => {
            try {
                const bidsData = await getAuctionBids(auctionId);
                console.log(bidsData);
                setBids(bidsData);
            } catch (error) {
                console.error("Failed to fetch bids:", error);
                alert("Failed to fetch bids: " + error);
            }
        };

        fetchBids();
    }, [auctionId]);

    if (!auctionDetails) {
        return (
            <div
                className="min-h-screen flex items-center justify-center"
                style={{ backgroundColor: colors.offWhite, color: colors.dark }}
            >
                <p>Loading auction details...</p>
            </div>
        );
    }

    const now = new Date();
    let status = "Not Started";
    if (auctionDetails.startedAt && new Date(auctionDetails.startedAt) <= now) {
        status =
            auctionDetails.endsAt && new Date(auctionDetails.endsAt) <= now
                ? "Finished"
                : "Ongoing";
    }

    const formatDate = (date: string | Date | null | undefined) =>
        date
            ? new Date(date).toLocaleString(undefined, {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
              })
            : "—";

    const handleBidSubmit = async () => {
        if (!bidAmount) {
            alert("Please enter a bid amount.");
            return;
        }

        try {
            setLoading(true);
            if (
                confirm(
                    `Are you sure you want to place a bid of $${parseFloat(
                        bidAmount
                    ).toFixed(2)}?`
                )
            ) {
                await placeBid(auctionId, parseFloat(bidAmount));
            } else {
                setLoading(false);
                return;
            }
            alert("Bid submitted successfully!");
            setBidAmount("");

            // Refresh auction details and bids
            const details = await getAuctionDetails(auctionId);
            setAuctionDetails(details);
            const bidsData = await getAuctionBids(auctionId);
            setBids(bidsData);
        } catch (error: any) {
            alert("Failed to submit bid: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-start pt-10 px-4"
            style={{ backgroundColor: colors.offWhite }}
        >
            <div className="w-full max-w-4xl bg-[#667f59] rounded-2xl shadow-lg p-6 sm:p-8">
                <div className="relative flex items-center mb-4 sm:mb-8">
                    {/* Back Button */}
                    <div
                        className="text-lg lg:text-base font-semibold cursor-pointer bg-[#333030] px-4 py-2 rounded-lg shadow absolute left-0"
                        style={{ color: colors.offWhite }}
                        onClick={() => window.history.back()}
                    >
                        Back
                    </div>

                    {/* Auction Title */}
                    <h1
                        className="absolute left-1/2 transform -translate-x-1/2 text-3xl font-bold text-center"
                        style={{ color: colors.dark }}
                    >
                        {auctionDetails.name}
                    </h1>

                    {/* Bookmark Button */}
                    {isGuest ? null : (
                        <div className="absolute right-0">
                            {isBookmarked ? (
                                <button
                                    className="bg-[#7c1616ff] text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                                    onClick={handleRemoveBookmark}
                                >
                                    Remove Bookmark
                                </button>
                            ) : (
                                <button
                                    className="bg-[#2c9d4d] text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                                    onClick={handleAddBookmark}
                                >
                                    Add Bookmark
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <hr className="border-[#88985b] mb-6" />

                {/* Status */}
                <div className="bg-[#f0f0e4] p-4 rounded-lg mb-6 inline-block">
                    <p
                        className="text-lg font-semibold"
                        style={{
                            color:
                                status === "Ongoing"
                                    ? colors.accentGreen
                                    : status === "Finished"
                                    ? colors.accentRed
                                    : colors.oliveDark,
                        }}
                    >
                        Status: {status}
                    </p>
                </div>

                {/* Core Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm sm:text-base">
                    <p>
                        <strong>Category:</strong> {auctionDetails.category}
                    </p>
                    <p>
                        <strong>First Bid:</strong> $
                        {Number(auctionDetails.firstBid).toFixed(2)}
                    </p>
                    <p>
                        <strong>Buy Price:</strong> $
                        {Number(auctionDetails.buyPrice).toFixed(2)}
                    </p>
                    <p>
                        <strong>Current Price:</strong> $
                        {Number(auctionDetails.currently ?? 0).toFixed(2)}
                    </p>
                    <p>
                        <strong>Bids:</strong> {auctionDetails.numberOfBids}
                    </p>
                    {/* Map instead of raw coordinates */}
                    <div className="col-span-1 sm:col-span-2 h-64 rounded overflow-hidden">
                        <MapContainer
                            center={[auctionDetails.lat, auctionDetails.lon]}
                            zoom={13}
                            scrollWheelZoom={false}
                            className="h-full w-full rounded-lg shadow"
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker
                                position={[
                                    auctionDetails.lat,
                                    auctionDetails.lon,
                                ]}
                                icon={markerIcon}
                            >
                                <Popup>
                                    {auctionDetails.name}
                                    <br />
                                    Lat: {auctionDetails.lat}, Lon:{" "}
                                    {auctionDetails.lon}
                                </Popup>
                            </Marker>
                        </MapContainer>
                    </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm sm:text-base">
                    <p>
                        <strong>Started At:</strong>{" "}
                        {formatDate(auctionDetails.startedAt)}
                    </p>
                    <p>
                        <strong>Ends At:</strong>{" "}
                        {formatDate(auctionDetails.endsAt)}
                    </p>
                </div>

                {/* Description */}
                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-2">
                        Description:{" "}
                    </h2>
                    <p className="text-sm sm:text-base">
                        {auctionDetails.description}
                    </p>
                </div>

                {/* Winner Info */}
                {status === "Finished" && (
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold mb-2 ">Winner</h2>
                        <p className="text-sm sm:text-base text-[#e2c750ff]">
                            <strong className="">Winner: </strong>
                            {auctionDetails.winnerId ?? "No winner"}
                        </p>
                        <p className="text-sm sm:text-base">
                            <strong>Final Price:</strong> $
                            {Number(auctionDetails.currently ?? 0).toFixed(2)}
                        </p>
                    </div>
                )}

                {/* Bid Form - only if Ongoing */}
                {status === "Ongoing" &&
                    (isGuest ? (
                        <div className="mb-6 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                            <p>
                                You are viewing this auction as a guest. Please
                                log in or register to place bids.
                            </p>
                        </div>
                    ) : (
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold mb-2">
                                Place a Bid
                            </h2>
                            <div className="flex gap-3 items-center">
                                <input
                                    type="number"
                                    className="border p-2 rounded w-40"
                                    placeholder="Enter bid"
                                    value={bidAmount}
                                    onChange={(e) =>
                                        setBidAmount(e.target.value)
                                    }
                                    min={
                                        Number(auctionDetails.currently ?? 0) +
                                        1
                                    }
                                    step="0.01"
                                />
                                <button
                                    onClick={handleBidSubmit}
                                    disabled={loading}
                                    className="bg-[#333030] hover:bg-[#443030] text-white px-4 py-2 rounded-lg shadow disabled:opacity-50 cursor-pointer font-semibold"
                                >
                                    {loading ? "Submitting..." : "Submit Bid"}
                                </button>
                            </div>
                        </div>
                    ))}

                {/* Bids List */}
                <div>
                    <h2 className="text-lg font-semibold mb-3">Bids</h2>
                    {bids && bids.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border-2 border-gray-300 ">
                            <table className="w-full border border-gray-300 text-sm sm:text-base bg-[#667f59]">
                                <thead>
                                    <tr className="bg-[#333030] text-white">
                                        <th className="p-2 text-left ">
                                            Bidder
                                        </th>
                                        <th className="p-2 text-left">
                                            Amount
                                        </th>
                                        <th className="p-2 text-left">
                                            Placed At
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bids.map((bid: Bid, index: number) => (
                                        <tr
                                            key={index}
                                            className="border-t border-gray-200 hover:bg-[#88985b]"
                                        >
                                            <td className="p-2 font-semibold">
                                                {bid.userID}
                                            </td>
                                            <td className="p-2">
                                                ${Number(bid.amount).toFixed(2)}
                                            </td>
                                            <td className="p-2">
                                                {formatDate(bid.time)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p>No bids placed yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
