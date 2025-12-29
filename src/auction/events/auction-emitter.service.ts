import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const AUCTION_END_EVENT = 'auction.end';
export const BID_OUTBID = 'bid.outbid';
export const BID_REFUND = 'bid.refund';

@Injectable()
export class AuctionEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  // --- Auction ---
  public emitAuctionEndEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_END_EVENT, auctionId);
  }

  // --- Bid ---
  public emitBidOutbidEvent(auctionId: number, userId: number) {
    this.eventEmitter.emit(BID_OUTBID, { auctionId, userId });
  }

  public emitBidRefundEvent(auctionId: number, userId: number) {
    this.eventEmitter.emit(BID_REFUND, { auctionId, userId });
  }
}
