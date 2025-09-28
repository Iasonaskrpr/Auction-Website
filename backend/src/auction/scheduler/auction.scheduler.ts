import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma/prisma.service';

/* Auction Schedule, for managing auction events */
@Injectable()
export class auctionScheduler {
    constructor(
        private schedulerRegistry: SchedulerRegistry,
        private prisma: PrismaService,
    ) {}

    /* Set a timeout event for ending the auction */
    setEvent(ItemID: string, endsAt: Date) {
        const timeoutId = `${ItemID}-timeout`;
        const callback = () => {
            this.endAuction(ItemID);
        };
        const delay = endsAt.getTime() - new Date().getTime();
        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    /* Change the timeout event for ending the auction */
    changeEvent(ItemID: string, endsAt?: Date) {
        const timeoutId = `${ItemID}-timeout`;

        // Safe delete: catch the "not found" error
        try {
            this.schedulerRegistry.deleteTimeout(timeoutId);
        } catch {
            // Timeout didn't exist, that's fine — we'll just create it fresh
        }

        const callback = () => {
            this.endAuction(ItemID);
        };

        let delay: number;
        if (!endsAt) {
            delay = 60 * 1000; // 1 minute
        } else {
            delay = endsAt.getTime() - new Date().getTime();
        }

        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    /* Triggered when a buy now is made (The auction is ended immediately) */
    buyNowTriggered(ItemID: string) {
        const timeoutId = `${ItemID}-timeout`;
        try {
            this.schedulerRegistry.deleteTimeout(timeoutId);
            
        } catch {
            // Timeout didn't exist, that's fine — we'll just ignore it
        }
        this.endAuction(ItemID);
    }

    /* End the auction*/
    async endAuction(itemID: string) {
        const auction = await this.prisma.auction.findUnique({
            where: {
                itemID,
            },
        });
        console.log(`Auction ${itemID} ended.`);
        console.log(auction);
        console.log(auction?.highestBidder);
        if (auction && auction.highestBidder) {
            await this.prisma.auction.update({
                where: {
                    itemID,
                },
                data: {
                    winnerId: auction.highestBidder,
                },
            });
            const winner = await this.prisma.user.findUnique({
                where: {
                    username: auction.highestBidder,
                },
                select: {
                    canMessageSeller: true,
                },
            });
            /* Make sure that the winner and auctioner can message each other */
            if (winner && !winner.canMessageSeller.includes(auction.auctionerId)) {
                await this.prisma.user.update({
                    where: {
                        username: auction.highestBidder,
                    },
                    data: {
                        canMessageSeller: { push: auction.auctionerId },
                    },
                });
                await this.prisma.user.update({
                    where: {
                        username: auction.auctionerId,
                    },
                    data: {
                        canMessageBuyer: { push: auction.highestBidder },
                    },
                });
            }
        }
    }
}
