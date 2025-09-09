/*
  Warnings:

  - The primary key for the `Search` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "public"."Search" DROP CONSTRAINT "Search_pkey",
ADD COLUMN     "searchId" SERIAL NOT NULL,
ALTER COLUMN "searchQuery" DROP NOT NULL,
ADD CONSTRAINT "Search_pkey" PRIMARY KEY ("searchId");
