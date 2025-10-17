import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardModule } from 'src/card/card.module';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { Bid } from 'src/database/entities/auctions/bid.entity';
import { UserModule } from 'src/user/user.module';
import { AuctionController } from './controllers/auction.controller';
import { AuctionService } from './services/auction.service';
import { AuctionRepository } from './repositories/auction.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Auction, Bid]), CardModule, UserModule],
  controllers: [AuctionController],
  providers: [AuctionService, AuctionRepository],
  exports: [],
})
export class AuctionModule {}
