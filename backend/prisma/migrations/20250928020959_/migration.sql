/*
  Warnings:

  - You are about to drop the column `canMessage` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "canMessage",
ADD COLUMN     "canMessageBuyer" TEXT[],
ADD COLUMN     "canMessageSeller" TEXT[];
