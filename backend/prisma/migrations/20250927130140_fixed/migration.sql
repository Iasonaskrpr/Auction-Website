-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "topRecommendations" TEXT[];

-- CreateTable
CREATE TABLE "public"."AverageRecomendations" (
    "topRecomendations" SERIAL NOT NULL,
    "topAverageRecommendations" TEXT[],

    CONSTRAINT "AverageRecomendations_pkey" PRIMARY KEY ("topRecomendations")
);
