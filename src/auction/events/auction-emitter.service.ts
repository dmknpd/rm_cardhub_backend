import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const AUCTION_START_EVENT = 'auction.start';
export const AUCTION_END_EVENT = 'auction.end';
export const AUCTION_CANCEL_EVENT = 'auction.cancel';
export const BID_OUTBID_EVENT = 'bid.outbid';
export const BID_REFUND_EVENT = 'bid.refund';

@Injectable()
export class AuctionEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  // --- Auction ---
  public emitAuctionStartEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_START_EVENT, auctionId);
  }

  public emitAuctionEndEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_END_EVENT, auctionId);
  }

  public emitAuctionCancelEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_CANCEL_EVENT, auctionId);
  }

  // --- Bid ---
  public emitBidOutbidEvent(auctionId: number, userId: number) {
    this.eventEmitter.emit(BID_OUTBID_EVENT, { auctionId, userId });
  }

  public emitBidRefundEvent(auctionId: number, userId: number) {
    this.eventEmitter.emit(BID_REFUND_EVENT, { auctionId, userId });
  }
}
