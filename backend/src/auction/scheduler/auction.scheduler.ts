import { SchedulerRegistry } from "@nestjs/schedule";

/* Auction Schedule, for managing auction events */
export class auctionScheduler{
    constructor(private schedulerRegistry: SchedulerRegistry){}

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

    /* End the auction - NOT YET IMPLEMENTED */
    endAuction(ItemID: string){
        console.log("Auction ended");
    }
}