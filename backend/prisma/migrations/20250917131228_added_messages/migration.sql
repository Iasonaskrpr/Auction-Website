-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "CanMessage" TEXT[],
ADD COLUMN     "UnreadMessages" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "public"."Message" (
    "messageId" SERIAL NOT NULL,
    "ReceiverId" TEXT NOT NULL,
    "SenderId" TEXT NOT NULL,
    "MessageBody" TEXT NOT NULL,
    "MessageTitle" TEXT NOT NULL,
    "Read" BOOLEAN NOT NULL DEFAULT false,
    "AuctionId" TEXT NOT NULL,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("messageId")
);

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_SenderId_fkey" FOREIGN KEY ("SenderId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_ReceiverId_fkey" FOREIGN KEY ("ReceiverId") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Message" ADD CONSTRAINT "Message_AuctionId_fkey" FOREIGN KEY ("AuctionId") REFERENCES "public"."Auction"("ItemID") ON DELETE RESTRICT ON UPDATE CASCADE;
