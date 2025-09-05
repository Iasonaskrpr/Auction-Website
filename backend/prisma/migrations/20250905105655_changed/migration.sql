-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "newPassword" TEXT,
ADD COLUMN     "passwordChange" BOOLEAN NOT NULL DEFAULT false;
