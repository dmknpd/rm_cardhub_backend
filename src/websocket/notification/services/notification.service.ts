import { Injectable } from '@nestjs/common';

import { UserSessionService } from '../../services/users-session.service';

import { CardResponseDto } from 'src/card/dto/card/card-response.dto';

import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CardSetResponseDto } from 'src/card/dto/card-set/card-set-response.dto';
import { CardService } from 'src/card/services/card.service';
import { CardSetService } from 'src/card/services/card-set.service';
import { MessageService } from 'src/chat/services/message.service';
import { AppGateway } from 'src/websocket/gateway/app.gateway';
import { MessageResponseDto } from 'src/chat/dto/message-response.dto';
import { AuctionService } from 'src/auction/services/auction.service';
import { AuctionResponseDto } from 'src/auction/dto/auction-response.dto';

@Injectable()
export class NotificationService {
  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly appGateway: AppGateway,
    private readonly cardService: CardService,
    private readonly cardSetService: CardSetService,
    private readonly messageService: MessageService,
    private readonly auctionService: AuctionService,
  ) {}

  // --- Message ---
  public async notifyNewMessage(
    userId: number,
    chatId: number,
    messageId: number,
  ) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const message = await this.messageService.getByIdWithSender(messageId);
    const messageDto = transformToDto(MessageResponseDto, message);

    this.appGateway.sendNotification<{
      chatId: number;
      message: MessageResponseDto;
    }>(socketIds, 'newMessageNotification', { chatId, message: messageDto });
  }

  // --- Cards ---
  public async notifyCardAcquired(userId: number, cardId: number) {
    await this.notify(
      userId,
      () => this.cardService.getById(cardId),
      CardResponseDto,
      'cardAcquiredNotification',
    );
  }

  public async notifyCardRemoved(userId: number, cardId: number) {
    await this.notify(
      userId,
      () => this.cardService.getById(cardId),
      CardResponseDto,
      'cardRemovedNotification',
    );
  }

  // --- Card Sets ---
  public async notifyCardSetCompleted(userId: number, cardSetId: number) {
    await this.notify(
      userId,
      () => this.cardSetService.getCardSetWithCards(cardSetId),
      CardSetResponseDto,
      'cardSetCompletedNotification',
    );
  }

  public async notifyCardSetBroken(userId: number, cardSetId: number) {
    await this.notify(
      userId,
      () => this.cardSetService.getCardSetWithCards(cardSetId),
      CardSetResponseDto,
      'cardSetBrokenNotification',
    );
  }

  // --- Bids ---
  public async notifyBidOutbid(userId: number, auctionId: number) {
    await this.notify(
      userId,
      () => this.auctionService.getByIdWithDetails(auctionId),
      AuctionResponseDto,
      'bidOutbidNotification',
    );
  }

  public async notifyBidRefund(userId: number, auctionId: number) {
    await this.notify(
      userId,
      () => this.auctionService.getByIdWithDetails(auctionId),
      AuctionResponseDto,
      'bidRefundNotification',
    );
  }

  private async notify<T, R>(
    userId: number,
    getEntity: () => Promise<T>,
    dtoClass: new () => R,
    event: string,
  ) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);
    if (socketIds.length === 0) return;

    const entity = await getEntity();
    const dto = transformToDto(dtoClass, entity);

    this.appGateway.sendNotification<R>(socketIds, event, dto);
  }
}
