import { Auction } from "@/components/types";
import React from "react";
import { useRouter } from "next/navigation";

interface Props {
    auction: Auction;
}

export default function FinishedAuctionCard({ auction }: Props) {
    const colors = {
        dark: "#333030",
        offWhite: "#f0f0e4",
        accentRed: "#b34747",
    };

    const currentlyNumber = Number(auction.currently ?? 0);
    const router = useRouter();

    return (
        <div
            className="p-4 sm:p-6 md:p-8 rounded-2xl flex flex-col gap-3 shadow-lg w-full mx-auto transition-transform hover:scale-[1.02] cursor-pointer"
            onClick={() => {
                router.push(`/home/sellerView/auction/${auction.itemID}`);
            }}
            style={{ backgroundColor: colors.offWhite, color: colors.dark }}
        >
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold">
                {auction.name}
            </h3>
            <p className="text-sm sm:text-base">
                <strong>Category:</strong> {auction.category}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Final Price:</strong> ${currentlyNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Winner:</strong> {auction.winnerId ?? "No winner"}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Description:</strong>
            </p>
            <p className="text-sm sm:text-base">{auction.description}</p>
            <p className="text-sm sm:text-base">
                <strong>Ended At:</strong>{" "}
                {new Date(auction.endsAt!).toLocaleString(undefined, {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false, // 24-hour format
                })}
            </p>
        </div>
    );
}
