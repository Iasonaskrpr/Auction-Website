"use client";

import React from "react";
import { Auction } from "@/components/types";
import { useRouter } from "next/navigation";

interface Props {
    auction: Auction;
}

export default function OngoingAuctionCard({ auction }: Props) {
    const colors = {
        dark: "#333030",
        oliveDark: "#667f59",
        offWhite: "#f0f0e4",
    };

    const currentlyNumber = Number(auction.currently ?? 0);
    const firstBidNumber = Number(auction.firstBid ?? 0);
    const buyPriceNumber = Number(auction.buyPrice ?? 0);
    const router = useRouter();

    return (
        <div
            className="p-4 sm:p-6 md:p-8 rounded-2xl flex flex-col gap-3 transition-transform hover:scale-[1.02] w-full mx-auto cursor-pointer"
            onClick={() => { router.push(`/home/sellerView/auction/${auction.itemID}`) }}
            style={{
                backgroundColor: colors.oliveDark,
                boxShadow: `0 8px 20px ${colors.dark}80`,
                color: colors.offWhite,
            }}
        >
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold">
                {auction.name}
            </h3>
            <p className="text-sm sm:text-base">
                <strong>Category:</strong> {auction.category}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Current Bid:</strong> ${currentlyNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>First Bid:</strong> ${firstBidNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Buy Price:</strong> ${buyPriceNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Description:</strong> {auction.description}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Location:</strong> Lat {auction.lat}, Lon {auction.lon}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Starts At:</strong>{" "}
                {auction.startedAt
                    ? new Date(auction.startedAt).toLocaleString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          second: "numeric",
                          hour12: false, // 24-hour format
                      })
                    : "Not specified"}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Ends At:</strong>{" "}
                {auction.endsAt
                    ? new Date(auction.endsAt).toLocaleString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          second: "numeric",
                          hour12: false, // 24-hour format
                      })
                    : "Not specified"}
            </p>
        </div>
    );
}
