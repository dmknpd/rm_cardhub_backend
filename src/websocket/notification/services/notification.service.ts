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
import { NotificationRepository } from '../repositories/notification.repository';
import { NotificationType } from 'src/database/entities/notifications/notification.entity';

@Injectable()
export class NotificationService {
  constructor(
    private readonly repository: NotificationRepository,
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
    const card = await this.cardService.getById(cardId);
    const dto = transformToDto(CardResponseDto, card);

    await this.createAndNotify(
      userId,
      dto,
      NotificationType.CARD_ACQUIRED,
      'cardAcquiredNotification',
    );
  }
  // public async notifyCardAcquired(userId: number, cardId: number) {
  //   const card = await this.cardService.getById(cardId);

  //   this.notify(userId, card, CardResponseDto, 'cardAcquiredNotification');
  // }

  public async notifyCardRemoved(userId: number, cardId: number) {
    const card = await this.cardService.getById(cardId);

    this.notify(userId, card, CardResponseDto, 'cardRemovedNotification');
  }

  // --- Card Sets ---
  public async notifyCardSetCompleted(userId: number, cardSetId: number) {
    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);

    this.notify(
      userId,
      cardSet,
      CardSetResponseDto,
      'cardSetCompletedNotification',
    );
  }

  public async notifyCardSetBroken(userId: number, cardSetId: number) {
    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);

    this.notify(
      userId,
      cardSet,
      CardSetResponseDto,
      'cardSetBrokenNotification',
    );
  }

  // --- Auctions ---
  public async notifyAuctionEndedOwner(auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);
    const userId = auction.createdBy.id;

    this.notify(
      userId,
      auction,
      AuctionResponseDto,
      'auctionEndedNotification',
    );
  }

  public async notifyAuctionCanceledOwner(auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);
    const userId = auction.createdBy.id;

    this.notify(
      userId,
      auction,
      AuctionResponseDto,
      'auctionCanceledNotification',
    );
  }

  // --- Bids ---
  public async notifyBidOutbid(userId: number, auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);

    this.notify(userId, auction, AuctionResponseDto, 'bidOutbidNotification');
  }

  public async notifyBidRefund(userId: number, auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);

    this.notify(userId, auction, AuctionResponseDto, 'bidRefundNotification');
  }

  private notify<T, R>(
    userId: number,
    entity: T,
    dtoClass: new () => R,
    event: string,
  ) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);
    if (socketIds.length === 0) return;

    const dto = transformToDto(dtoClass, entity);

    this.appGateway.sendNotification<R>(socketIds, event, dto);
  }

  private async createAndNotify(
    userId: number,
    payload: Record<string, string | number>,
    type: NotificationType,
    event: string,
  ) {
    await this.repository.create({
      user: { id: userId },
      type,
      payload,
    });

    const socketIds = this.userSessionService.getSocketIdsForUser(userId);
    if (socketIds.length === 0) return;

    this.appGateway.sendNotification(socketIds, event, payload);
  }
}
