/*
  Warnings:

  - Added the required column `desc` to the `BuyerRating` table without a default value. This is not possible if the table is not empty.
  - Added the required column `desc` to the `SellerRating` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."BuyerRating" ADD COLUMN     "desc" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."SellerRating" ADD COLUMN     "desc" TEXT NOT NULL;
