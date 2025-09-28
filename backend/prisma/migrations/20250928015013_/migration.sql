/*
  Warnings:

  - You are about to drop the column `auctionId` on the `BuyerRating` table. All the data in the column will be lost.
  - You are about to drop the column `auctionId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `auctionId` on the `SellerRating` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."BuyerRating" DROP CONSTRAINT "BuyerRating_auctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Message" DROP CONSTRAINT "Message_auctionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."SellerRating" DROP CONSTRAINT "SellerRating_auctionId_fkey";

-- DropIndex
DROP INDEX "public"."Auction_auctionerId_name_key";

-- DropIndex
DROP INDEX "public"."BuyerRating_auctionId_key";

-- DropIndex
DROP INDEX "public"."SellerRating_auctionId_key";

-- AlterTable
ALTER TABLE "public"."BuyerRating" DROP COLUMN "auctionId";

-- AlterTable
ALTER TABLE "public"."Message" DROP COLUMN "auctionId",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "public"."SellerRating" DROP COLUMN "auctionId";
