import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const AUCTION_END_EVENT = 'auction.end';

@Injectable()
export class AuctionEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emitAuctionEndEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_END_EVENT, auctionId);
  }
}
