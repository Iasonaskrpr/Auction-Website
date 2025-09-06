/*
  Warnings:

  - Added the required column `lat` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lon` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Auction" ADD COLUMN     "lat" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "lon" DOUBLE PRECISION NOT NULL,
ALTER COLUMN "Currently" DROP NOT NULL;
