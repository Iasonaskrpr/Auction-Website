/*
  Warnings:

  - A unique constraint covering the columns `[auctionerId,Name]` on the table `Auction` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Auction_auctionerId_Name_key" ON "public"."Auction"("auctionerId", "Name");
