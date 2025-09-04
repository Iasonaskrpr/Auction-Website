"use client";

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

type Bidder = {
  UserID: string;
  Rating: number;
  Location?: string;
  Country?: string;
};

type Bid = {
  Bidder: Bidder;
  Time: string; // ISO string or Date
  Amount: number;
};

type AuctionItemProps = {
  ItemID: string;
  Name: string;
  Category: string[];
  Currently: number;
  Buy_Price?: number;
  First_Bid: number;
  Number_of_Bids: number;
  Bids: Bid[];
  Location?: { Country?: string; Latitude?: number; Longitude?: number };
  Started: string; // ISO string or Date
  Ends: string; // ISO string or Date
  Seller: { UserID: string; Rating: number };
  Description: string;
};

export default function AuctionItem({
  ItemID,
  Name,
  Category,
  Currently,
  Buy_Price,
  First_Bid,
  Number_of_Bids,
  Bids,
  Location,
  Started,
  Ends,
  Seller,
  Description,
}: AuctionItemProps) {
  return (
    <div
      className="rounded-xl p-6 shadow-md hover:shadow-lg transition cursor-pointer text-[#667f59] font-bold"
      style={{ backgroundColor: colors.offWhite, border: `2px solid ${colors.tanDark}` }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-xl" style={{ color: colors.dark }}>
          {Name}
        </h3>
        <span
          className="text-sm font-semibold px-2 py-1 rounded"
          style={{ backgroundColor: colors.oliveLight, color: colors.offWhite }}
        >
          {Category.join(", ")}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-700 mb-4">{Description}</p>

      {/* Auction Info */}
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="font-semibold" style={{ color: colors.deepPurple }}>
            Current Bid:
          </span>{" "}
          ${Currently} {Buy_Price && `(Buy Now: $${Buy_Price})`}
        </div>
        <div>
          <span className="font-semibold" style={{ color: colors.deepPurple }}>
            First Bid:
          </span>{" "}
          ${First_Bid}
        </div>
        <div>
          <span className="font-semibold" style={{ color: colors.deepPurple }}>
            Bids:
          </span>{" "}
          {Number_of_Bids}
        </div>
        {Location && (
          <div>
            <span className="font-semibold" style={{ color: colors.deepPurple }}>
              Location:
            </span>{" "}
            {Location.Country}{" "}
            {Location.Latitude && `(${Location.Latitude}, ${Location.Longitude})`}
          </div>
        )}
      </div>

      {/* Seller */}
      <div className="mb-4 text-sm">
        <span className="font-semibold" style={{ color: colors.blueGray }}>
          Seller:
        </span>{" "}
        {Seller.UserID} (Rating: {Seller.Rating})
      </div>

      {/* Auction Period */}
      <div className="mb-4 text-sm">
        <span className="font-semibold" style={{ color: colors.blueGray }}>
          Auction Period:
        </span>{" "}
        {new Date(Started).toLocaleString()} - {new Date(Ends).toLocaleString()}
      </div>

      {/* Bids */}
      {Bids.length > 0 && (
        <div className="text-sm">
          <h4 className="font-semibold mb-2" style={{ color: colors.deepPurple }}>
            Bids:
          </h4>
          <ul className="space-y-1 max-h-32 overflow-y-auto">
            {Bids.map((bid, index) => (
              <li
                key={index}
                className="border-b border-gray-300 pb-1 flex justify-between"
              >
                <span className="font-medium" style={{ color: colors.dark }}>
                  {bid.Bidder.UserID}
                </span>
                <span className="text-green-700 font-semibold">
                  ${bid.Amount} at {new Date(bid.Time).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
