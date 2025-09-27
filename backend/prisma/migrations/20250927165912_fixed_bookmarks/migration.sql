/*
  Warnings:

  - A unique constraint covering the columns `[userId,auctionId]` on the table `Bookmark` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Bookmark_userId_auctionId_key" ON "public"."Bookmark"("userId", "auctionId");
