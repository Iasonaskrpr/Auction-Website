/*
  Warnings:

  - The primary key for the `Visit` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "public"."Visit" DROP CONSTRAINT "Visit_pkey",
ADD COLUMN     "visitId" SERIAL NOT NULL,
ADD CONSTRAINT "Visit_pkey" PRIMARY KEY ("visitId");
