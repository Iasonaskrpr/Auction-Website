import { SchedulerRegistry } from "@nestjs/schedule";

export class auctionScheduler{
    constructor(private schedulerRegistry: SchedulerRegistry){}

    setEvent(ItemID: string, endsAt: Date){
        const timeoutId = `${ItemID}-timeout`;
        const callback = () => {
            this.endAuction(ItemID);
        };
        const delay = endsAt.getTime() - new Date().getTime();
        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    changeEvent(ItemID: string, endsAt?: Date){
        const timeoutId = `${ItemID}-timeout`;
        this.schedulerRegistry.deleteTimeout(timeoutId);
        const callback = () => {
            this.endAuction(ItemID);
        };
        let delay : number;
        if(!endsAt){
            delay = new Date().getTime() + 60 *1000; // 1 minute
        }
        else{
            delay = endsAt.getTime() - new Date().getTime();
        }
        const timeout = setTimeout(callback, delay);
        this.schedulerRegistry.addTimeout(timeoutId, timeout);
    }

    buyNowTriggered(ItemID: string){
        const timeoutId = `${ItemID}-timeout`;
        this.schedulerRegistry.deleteTimeout(timeoutId);
        this.endAuction(ItemID);
    }

    endAuction(ItemID: string){
        console.log("Auction ended");
    }
}