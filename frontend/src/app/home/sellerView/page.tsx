"use client";

import { useState } from "react";
import AuctionItem from "../../../components/AuctionItem";

export default function SellerView() {
  const username = "SellerUser"; // Replace with real username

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

  // Sample auction items with full fields
  const [auctionItems] = useState([
    {
      ItemID: "A001",
      Name: "Antique Vase",
      Category: ["Antiques", "Decor"],
      Currently: 100,
      Buy_Price: 500,
      First_Bid: 50,
      Number_of_Bids: 2,
      Bids: [
        { Bidder: { UserID: "user1", Rating: 5 }, Time: new Date().toISOString(), Amount: 80 },
        { Bidder: { UserID: "user2", Rating: 4 }, Time: new Date().toISOString(), Amount: 100 },
      ],
      Location: { Country: "Greece", Latitude: 37.9838, Longitude: 23.7275 },
      Started: new Date().toISOString(),
      Ends: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // +7 days
      Seller: { UserID: username, Rating: 5 },
      Description: "A beautiful antique vase in excellent condition.",
    },
    {
      ItemID: "A002",
      Name: "Vintage Watch",
      Category: ["Watches", "Vintage"],
      Currently: 250,
      First_Bid: 200,
      Number_of_Bids: 1,
      Bids: [
        { Bidder: { UserID: "user3", Rating: 4 }, Time: new Date().toISOString(), Amount: 250 },
      ],
      Location: { Country: "USA" },
      Started: new Date().toISOString(),
      Ends: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // +5 days
      Seller: { UserID: username, Rating: 5 },
      Description: "Classic vintage wristwatch in working condition.",
    },
  ]);

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: colors.offWhite }}>
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-8">
        <div className="text-2xl font-bold" style={{ color: colors.dark }}>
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
            style={{ backgroundColor: colors.oliveLight, color: colors.offWhite }}
            onClick={() => {
              window.location.href = "/home/buyerView"
            }}
          >
            Change to Buyer
          </button>
          <button
            className="px-4 py-2 rounded-lg font-semibold transition cursor-pointer"
            style={{ backgroundColor: colors.blueGray, color: colors.offWhite }}
            onClick={() => 
              {
                window.location.href = "/";
              }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Add Auction Button */}
      <div className="flex justify-center mb-6">
        <button
          className="px-6 py-3 rounded-lg font-semibold transition cursor-pointer"
          style={{ backgroundColor: colors.oliveDark, color: colors.offWhite }}
          onClick={() => alert("Add New Auction")}
        >
          Add New Auction
        </button>
      </div>

      {/* Auction Board */}
      <div
        className="mx-auto w-[95%] max-w-[1200px] p-6 rounded-2xl shadow-lg flex flex-col gap-4"
        style={{ backgroundColor: colors.tanLight }}
      >
        {auctionItems.map((item) => (
          <AuctionItem
            key={item.ItemID}
            ItemID={item.ItemID}
            Name={item.Name}
            Category={item.Category}
            Currently={item.Currently}
            Buy_Price={item.Buy_Price}
            First_Bid={item.First_Bid}
            Number_of_Bids={item.Number_of_Bids}
            Bids={item.Bids}
            Location={item.Location}
            Started={item.Started}
            Ends={item.Ends}
            Seller={item.Seller}
            Description={item.Description}
          />
        ))}
      </div>
    </div>
  );
}