/*
  Warnings:

  - The primary key for the `Auction` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `Buy_Price` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `Currently` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `Description` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `First_Bid` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `HighestBidder` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `ItemID` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `Name` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `Number_of_Bids` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `WinnerId` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `updateAt` on the `Auction` table. All the data in the column will be lost.
  - The primary key for the `Bid` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `Amount` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `BidId` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `Rating` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `Time` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `UserID` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `AuctionId` on the `BuyerRating` table. All the data in the column will be lost.
  - You are about to drop the column `AuctionId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `MessageBody` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `MessageTitle` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `Read` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `ReceiverId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `SenderId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `AuctionId` on the `SellerRating` table. All the data in the column will be lost.
  - You are about to drop the column `BNumberOfRatings` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `BRating` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `CanMessage` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `SNumberOfRatings` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `SRating` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `UnreadMessages` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `hashedRt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `newPassword` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `passwordChange` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `updateAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `AFM` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `Address` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `Country` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `FirstName` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `LastName` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `MiddleName` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `Phone` on the `UserInfo` table. All the data in the column will be lost.
  - You are about to drop the column `Postcode` on the `UserInfo` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[auctionerId,name]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[auctionId]` on the table `BuyerRating` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[auctionId]` on the table `SellerRating` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `buyPrice` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `description` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstBid` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - The required column `itemID` was added to the `Auction` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `name` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount` to the `Bid` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rating` to the `Bid` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userID` to the `Bid` table without a default value. This is not possible if the table is not empty.
  - Added the required column `auctionId` to the `BuyerRating` table without a default value. This is not possible if the table is not empty.
  - Added the required column `auctionId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `messageBody` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `messageTitle` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `receiverId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `senderId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `auctionId` to the `SellerRating` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `address` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `afm` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lastName` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `UserInfo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `postcode` to the `UserInfo` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Auction" DROP CONSTRAINT "Auction_WinnerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Bid" DROP CONSTRAINT "Bid_UserID_fkey";

-- DropForeignKey
ALTER TABLE "public"."Bid" DROP CONSTRAINT "Bid_auctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BuyerRating" DROP CONSTRAINT "BuyerRating_AuctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Message" DROP CONSTRAINT "Message_AuctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Message" DROP CONSTRAINT "Message_ReceiverId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Message" DROP CONSTRAINT "Message_SenderId_fkey";

-- DropForeignKey
ALTER TABLE "public"."SellerRating" DROP CONSTRAINT "SellerRating_AuctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Visit" DROP CONSTRAINT "Visit_auctionId_fkey";

-- DropIndex
DROP INDEX "public"."Auction_auctionerId_Name_key";

-- DropIndex
DROP INDEX "public"."BuyerRating_AuctionId_key";

-- DropIndex
DROP INDEX "public"."SellerRating_AuctionId_key";

-- AlterTable
ALTER TABLE "public"."Auction" DROP CONSTRAINT "Auction_pkey",
DROP COLUMN "Buy_Price",
DROP COLUMN "Currently",
DROP COLUMN "Description",
DROP COLUMN "First_Bid",
DROP COLUMN "HighestBidder",
DROP COLUMN "ItemID",
DROP COLUMN "Name",
DROP COLUMN "Number_of_Bids",
DROP COLUMN "WinnerId",
DROP COLUMN "updateAt",
ADD COLUMN     "buyPrice" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "currently" DECIMAL(65,30),
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "firstBid" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "highestBidder" TEXT,
ADD COLUMN     "itemID" TEXT NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "numberOfBids" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "winnerId" TEXT,
ADD CONSTRAINT "Auction_pkey" PRIMARY KEY ("itemID");

-- AlterTable
ALTER TABLE "public"."Bid" DROP CONSTRAINT "Bid_pkey",
DROP COLUMN "Amount",
DROP COLUMN "BidId",
DROP COLUMN "Rating",
DROP COLUMN "Time",
DROP COLUMN "UserID",
ADD COLUMN     "amount" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "bidId" SERIAL NOT NULL,
ADD COLUMN     "rating" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "userID" TEXT NOT NULL,
ADD CONSTRAINT "Bid_pkey" PRIMARY KEY ("bidId");

-- AlterTable
ALTER TABLE "public"."BuyerRating" DROP COLUMN "AuctionId",
ADD COLUMN     "auctionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Message" DROP COLUMN "AuctionId",
DROP COLUMN "MessageBody",
DROP COLUMN "MessageTitle",
DROP COLUMN "Read",
DROP COLUMN "ReceiverId",
DROP COLUMN "SenderId",
ADD COLUMN     "auctionId" TEXT NOT NULL,
ADD COLUMN     "messageBody" TEXT NOT NULL,
ADD COLUMN     "messageTitle" TEXT NOT NULL,
ADD COLUMN     "read" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "receiverId" TEXT NOT NULL,
ADD COLUMN     "senderId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."SellerRating" DROP COLUMN "AuctionId",
ADD COLUMN     "auctionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "BNumberOfRatings",
DROP COLUMN "BRating",
DROP COLUMN "CanMessage",
DROP COLUMN "SNumberOfRatings",
DROP COLUMN "SRating",
DROP COLUMN "UnreadMessages",
DROP COLUMN "hashedRt",
DROP COLUMN "newPassword",
DROP COLUMN "passwordChange",
DROP COLUMN "updateAt",
ADD COLUMN     "canMessage" TEXT[],
ADD COLUMN     "hashedRefreshToken" TEXT,
ADD COLUMN     "numOfRatingsAsBuyer" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "numOfRatingsAsSeller" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "ratingAsBuyer" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "ratingAsSeller" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "unreadMessages" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."UserInfo" DROP COLUMN "AFM",
DROP COLUMN "Address",
DROP COLUMN "Country",
DROP COLUMN "FirstName",
DROP COLUMN "LastName",
DROP COLUMN "MiddleName",
DROP COLUMN "Phone",
DROP COLUMN "Postcode",
ADD COLUMN     "address" TEXT NOT NULL,
ADD COLUMN     "afm" TEXT NOT NULL,
ADD COLUMN     "country" TEXT NOT NULL,
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "lastName" TEXT NOT NULL,
ADD COLUMN     "middleName" TEXT,
ADD COLUMN     "phone" TEXT NOT NULL,
ADD COLUMN     "postcode" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Auction_auctionerId_name_key" ON "public"."Auction"("auctionerId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "BuyerRating_auctionId_key" ON "public"."BuyerRating"("auctionId");

-- CreateIndex
CREATE UNIQUE INDEX "SellerRating_auctionId_key" ON "public"."SellerRating"("auctionId");

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("itemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Visit" ADD CONSTRAINT "Visit_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("itemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SellerRating" ADD CONSTRAINT "SellerRating_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("itemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BuyerRating" ADD CONSTRAINT "BuyerRating_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("itemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Auction" ADD CONSTRAINT "Auction_winnerId_fkey" FOREIGN KEY ("winnerId") REFERENCES "public"."User"("username") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Bid" ADD CONSTRAINT "Bid_userID_fkey" FOREIGN KEY ("userID") REFERENCES "public"."User"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("itemID") ON DELETE CASCADE ON UPDATE CASCADE;
