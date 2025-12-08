import { Injectable } from '@nestjs/common';

import { OnEvent } from '@nestjs/event-emitter';
import { AuctionService } from '../services/auction.service';
import { AUCTION_END_EVENT } from './auction-emitter.service';

@Injectable()
export class AuctionListenerService {
  constructor(private readonly auctionService: AuctionService) {}

  @OnEvent(AUCTION_END_EVENT)
  public async handleAuctionEnd(auctionId: number) {
    console.log('Auction ', auctionId, ' has ended');
    await this.auctionService.endAuction(auctionId);
  }
}
