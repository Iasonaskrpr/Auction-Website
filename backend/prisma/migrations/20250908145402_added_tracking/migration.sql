-- AlterTable
ALTER TABLE "public"."Auction" ADD COLUMN     "visits" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "public"."Visit" (
    "auctionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Visit_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "public"."Search" (
    "category" "public"."Category",
    "minPrice" INTEGER,
    "maxPrice" INTEGER,
    "searchQuery" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Search_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "public"."Visit" ADD CONSTRAINT "Visit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Visit" ADD CONSTRAINT "Visit_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Search" ADD CONSTRAINT "Search_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;
