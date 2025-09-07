/*
  Warnings:

  - The primary key for the `Auction` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE "public"."Bid" DROP CONSTRAINT "Bid_auctionId_fkey";

-- AlterTable
ALTER TABLE "public"."Auction" DROP CONSTRAINT "Auction_pkey",
ALTER COLUMN "ItemID" DROP DEFAULT,
ALTER COLUMN "ItemID" SET DATA TYPE TEXT,
ADD CONSTRAINT "Auction_pkey" PRIMARY KEY ("ItemID");
DROP SEQUENCE "Auction_ItemID_seq";

-- AlterTable
ALTER TABLE "public"."Bid" ALTER COLUMN "auctionId" SET DATA TYPE TEXT;

-- AddForeignKey
ALTER TABLE "public"."Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE CASCADE ON UPDATE CASCADE;
