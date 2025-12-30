import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardModule } from 'src/card/card.module';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { Bid } from 'src/database/entities/auctions/bid.entity';
import { UserModule } from 'src/user/user.module';
import { AuctionController } from './controllers/auction.controller';
import { AuctionService } from './services/auction.service';
import { AuctionRepository } from './repositories/auction.repository';
import { BidService } from './services/bid.service';
import { BidRepository } from './repositories/bid.repository';
import { BidController } from './controllers/bid.controller';
import { TransactionModule } from 'src/transaction/transaction.module';
import { AuctionEmitterService } from './events/auction-emitter.service';
import { AuctionListenerService } from './events/auction-listener.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Auction, Bid]),
    CardModule,
    UserModule,
    TransactionModule,
  ],
  controllers: [AuctionController, BidController],
  providers: [
    AuctionService,
    AuctionRepository,
    BidService,
    BidRepository,
    AuctionEmitterService,
    AuctionListenerService,
  ],
  exports: [AuctionService],
})
export class AuctionModule {}
