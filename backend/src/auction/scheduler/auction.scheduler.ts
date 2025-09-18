import { SchedulerRegistry } from "@nestjs/schedule";
import { PrismaService } from "src/prisma/prisma.service";

/* Auction Schedule, for managing auction events */
export class auctionScheduler{
    constructor(private schedulerRegistry: SchedulerRegistry, private prisma: PrismaService){}

    /* Set a timeout event for ending the auction */
    setEvent(ItemID: string, endsAt: Date){
        const timeoutId = `${ItemID}-timeout`;
        const callback = () => {
            this.endAuction(ItemID);
        };
        const delay = endsAt.getTime() - new Date().getTime();
        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    /* Change the timeout event for ending the auction */
    changeEvent(ItemID: string, endsAt?: Date){
        const timeoutId = `${ItemID}-timeout`;
        this.schedulerRegistry.deleteTimeout(timeoutId);
        const callback = () => {
            this.endAuction(ItemID);
        };
        let delay : number;
        if(!endsAt){
            delay = new Date().getTime() + 60 *1000; /* 1 minute */
        }
        else{
            delay = endsAt.getTime() - new Date().getTime();
        }
        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    /* Triggered when a buy now is made (The auction is ended immediately) */
    buyNowTriggered(ItemID: string){
        const timeoutId = `${ItemID}-timeout`;
        this.schedulerRegistry.deleteTimeout(timeoutId);
        this.endAuction(ItemID);
    }

    /* End the auction*/
    async endAuction(ItemID: string){
        const auction = await this.prisma.auction.findUnique({
            where:{
                ItemID
            }
        });
        if(auction && auction.HighestBidder){
            await this.prisma.auction.update({
                where:{
                    ItemID
                },
                data:{
                    WinnerId: auction.HighestBidder
                }
            });
            const winner = await this.prisma.user.findUnique({
                where:{
                    username: auction.HighestBidder
                },
                select:{
                    CanMessage: true
                }
            });
            /* Make sure that the winner and auctioner can message each other */
            if(winner && winner.CanMessage.includes(auction.auctionerId)){
                await this.prisma.user.update({
                    where:{
                        username: auction.HighestBidder
                    },
                    data:{
                        CanMessage:{push: auction.auctionerId}
                    }
                });
                await this.prisma.user.update({
                    where:{
                        username: auction.auctionerId
                    },
                    data:{
                        CanMessage:{push: auction.HighestBidder}
                    }
                });
            }
            
        }
        
    }
}