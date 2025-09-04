-- CreateEnum
CREATE TYPE "public"."GlobalRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "public"."ratingType" AS ENUM ('Seller', 'Buyer');

-- CreateEnum
CREATE TYPE "public"."ListingRole" AS ENUM ('GUEST', 'BIDDER', 'AUCTIONER');

-- CreateTable
CREATE TABLE "public"."User" (
    "username" TEXT NOT NULL,
    "hashedRt" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updateAt" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "role" "public"."GlobalRole" NOT NULL DEFAULT 'USER',
    "SRating" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "SNumberOfRatings" INTEGER NOT NULL DEFAULT 0,
    "BRating" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "BNumberOfRatings" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "User_pkey" PRIMARY KEY ("username")
);

-- CreateTable
CREATE TABLE "public"."SellerRating" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "score" INTEGER NOT NULL,
    "raterId" TEXT NOT NULL,
    "rateeId" TEXT NOT NULL,
    "type" "public"."ratingType" NOT NULL,

    CONSTRAINT "SellerRating_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."BuyerRating" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "score" INTEGER NOT NULL,
    "raterId" TEXT NOT NULL,
    "rateeId" TEXT NOT NULL,
    "type" "public"."ratingType" NOT NULL,

    CONSTRAINT "BuyerRating_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserInfo" (
    "username" TEXT NOT NULL,
    "FirstName" TEXT NOT NULL,
    "LastName" TEXT NOT NULL,
    "MiddleName" TEXT,
    "Phone" TEXT NOT NULL,
    "Address" TEXT NOT NULL,
    "AFM" TEXT NOT NULL,
    "Country" TEXT NOT NULL,
    "Postcode" TEXT NOT NULL,

    CONSTRAINT "UserInfo_pkey" PRIMARY KEY ("username")
);

-- CreateTable
CREATE TABLE "public"."Auction" (
    "ItemID" SERIAL NOT NULL,
    "Name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updateAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "Currently" DECIMAL(65,30) NOT NULL,
    "Buy_Price" DECIMAL(65,30) NOT NULL,
    "First_Bid" DECIMAL(65,30) NOT NULL,
    "Number_of_Bids" INTEGER NOT NULL DEFAULT 0,
    "Description" TEXT NOT NULL,
    "auctionerId" TEXT NOT NULL,

    CONSTRAINT "Auction_pkey" PRIMARY KEY ("ItemID")
);

-- CreateTable
CREATE TABLE "public"."Bid" (
    "BidId" SERIAL NOT NULL,
    "Time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UserID" TEXT NOT NULL,
    "Amount" DECIMAL(65,30) NOT NULL,
    "Rating" DOUBLE PRECISION NOT NULL,
    "auctionId" INTEGER NOT NULL,

    CONSTRAINT "Bid_pkey" PRIMARY KEY ("BidId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- AddForeignKey
ALTER TABLE "public"."SellerRating" ADD CONSTRAINT "SellerRating_rateeId_fkey" FOREIGN KEY ("rateeId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SellerRating" ADD CONSTRAINT "SellerRating_raterId_fkey" FOREIGN KEY ("raterId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BuyerRating" ADD CONSTRAINT "BuyerRating_rateeId_fkey" FOREIGN KEY ("rateeId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BuyerRating" ADD CONSTRAINT "BuyerRating_raterId_fkey" FOREIGN KEY ("raterId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserInfo" ADD CONSTRAINT "UserInfo_username_fkey" FOREIGN KEY ("username") REFERENCES "public"."User"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Auction" ADD CONSTRAINT "Auction_auctionerId_fkey" FOREIGN KEY ("auctionerId") REFERENCES "public"."User"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Bid" ADD CONSTRAINT "Bid_UserID_fkey" FOREIGN KEY ("UserID") REFERENCES "public"."User"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE CASCADE ON UPDATE CASCADE;
