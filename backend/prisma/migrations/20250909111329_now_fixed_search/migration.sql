-- AlterTable
ALTER TABLE "public"."Search" ADD COLUMN     "locationLat" DOUBLE PRECISION,
ADD COLUMN     "locationLon" DOUBLE PRECISION,
ADD COLUMN     "radiusKm" INTEGER;
