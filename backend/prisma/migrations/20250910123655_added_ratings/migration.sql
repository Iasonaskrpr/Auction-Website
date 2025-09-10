/*
  Warnings:

  - You are about to drop the column `type` on the `BuyerRating` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `SellerRating` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[AuctionId]` on the table `BuyerRating` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[AuctionId]` on the table `SellerRating` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `AuctionId` to the `BuyerRating` table without a default value. This is not possible if the table is not empty.
  - Added the required column `AuctionId` to the `SellerRating` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Auction" ADD COLUMN     "WinnerId" TEXT;

-- AlterTable
ALTER TABLE "public"."BuyerRating" DROP COLUMN "type",
ADD COLUMN     "AuctionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."SellerRating" DROP COLUMN "type",
ADD COLUMN     "AuctionId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "BuyerRating_AuctionId_key" ON "public"."BuyerRating"("AuctionId");

-- CreateIndex
CREATE UNIQUE INDEX "SellerRating_AuctionId_key" ON "public"."SellerRating"("AuctionId");

-- AddForeignKey
ALTER TABLE "public"."SellerRating" ADD CONSTRAINT "SellerRating_AuctionId_fkey" FOREIGN KEY ("AuctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BuyerRating" ADD CONSTRAINT "BuyerRating_AuctionId_fkey" FOREIGN KEY ("AuctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Auction" ADD CONSTRAINT "Auction_WinnerId_fkey" FOREIGN KEY ("WinnerId") REFERENCES "public"."User"("username") ON DELETE SET NULL ON UPDATE CASCADE;
