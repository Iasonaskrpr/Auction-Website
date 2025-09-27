// types.ts
export interface Auction {
    itemID: string;
    name: string;
    description: string;
    category: string;
    firstBid: number;
    buyPrice: number;
    lat: number;
    lon: number;
    numberOfBids: number;
    startedAt?: string | null;
    endsAt?: string | null;
    currently?: number; // optional for not started auctions
    winnerId?: string | null;
}

export interface SellerAuction extends Auction {
    winnerId?: string | null;
    highestBidder?: string | null;
}

export interface Bid {
    userID: string;
    amount: number;
    time: string;
}