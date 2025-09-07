-- CreateEnum
CREATE TYPE "public"."Category" AS ENUM ('ELECTRONICS', 'BOOKS', 'COLLECTIBLES', 'FASHION', 'OTHER');

-- AlterTable
ALTER TABLE "public"."Auction" ADD COLUMN     "category" "public"."Category" NOT NULL DEFAULT 'OTHER';
