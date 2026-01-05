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
import {
  Notification,
  NotificationType,
} from 'src/database/entities/notifications/notification.entity';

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
    const message = await this.messageService.getByIdWithSender(messageId);
    const dto = transformToDto(MessageResponseDto, message);

    this.notify(userId, { chatId, message: dto }, 'newMessageNotification');
  }

  // --- Cards ---
  public async notifyCardAcquired(userId: number, cardId: number) {
    const card = await this.cardService.getById(cardId);

    await this.repository.create({
      user: { id: userId },
      referenceId: cardId,
      name: card.name,
      type: NotificationType.CARD_ACQUIRED,
    });

    const dto = transformToDto(CardResponseDto, card);

    this.notify(userId, dto, 'cardAcquiredNotification');
  }

  public async notifyCardRemoved(userId: number, cardId: number) {
    const card = await this.cardService.getById(cardId);

    await this.repository.create({
      user: { id: userId },
      referenceId: cardId,
      name: card.name,
      type: NotificationType.CARD_REMOVED,
    });

    const dto = transformToDto(CardResponseDto, card);

    this.notify(userId, dto, 'cardRemovedNotification');
  }

  // --- Card Sets ---
  public async notifyCardSetCompleted(userId: number, cardSetId: number) {
    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);

    await this.repository.create({
      user: { id: userId },
      referenceId: cardSetId,
      name: cardSet.name,
      type: NotificationType.CARD_SET_COMPLETED,
    });

    const dto = transformToDto(CardSetResponseDto, cardSet);

    this.notify(userId, dto, 'cardSetCompletedNotification');
  }

  public async notifyCardSetBroken(userId: number, cardSetId: number) {
    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);

    await this.repository.create({
      user: { id: userId },
      referenceId: cardSetId,
      name: cardSet.name,
      type: NotificationType.CARD_SET_BROKEN,
    });

    const dto = transformToDto(CardSetResponseDto, cardSet);

    this.notify(userId, dto, 'cardSetBrokenNotification');
  }

  // --- Auctions ---
  public async notifyAuctionStart(auctionId: number) {
    const auction = await this.auctionService.getById(auctionId, [
      'createdBy',
      'userCard.card',
      'userCard.card.trackedByUsers',
    ]);
    const users = auction.userCard.card.trackedByUsers.filter(
      (user) => user.id !== auction.createdBy.id,
    );

    if (!users || users.length === 0) return;

    const dto = transformToDto(AuctionResponseDto, auction);

    await Promise.all(
      users.map(async (user) => {
        await this.repository.create({
          user: { id: user.id },
          referenceId: auctionId,
          name: auction.userCard.card.name,
          type: NotificationType.AUCTION_STARTED,
        });
        this.notify(user.id, dto, 'auctionStartedNotification');
      }),
    );
  }

  public async notifyAuctionEndedOwner(auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);
    const userId = auction.createdBy.id;

    const dto = transformToDto(AuctionResponseDto, auction);

    await this.repository.create({
      user: { id: userId },
      referenceId: auctionId,
      name: auction.userCard.card.name,
      type: NotificationType.AUCTION_ENDED,
    });

    this.notify(userId, dto, 'auctionEndedNotification');
  }

  public async notifyAuctionCanceledOwner(auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);
    const userId = auction.createdBy.id;

    const dto = transformToDto(AuctionResponseDto, auction);

    await this.repository.create({
      user: { id: userId },
      referenceId: auctionId,
      name: auction.userCard.card.name,
      type: NotificationType.AUCTION_CANCELED,
    });

    this.notify(userId, dto, 'auctionCanceledNotification');
  }

  // --- Bids ---
  public async notifyBidOutbid(userId: number, auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);

    await this.repository.create({
      user: { id: userId },
      referenceId: auctionId,
      name: auction.userCard.card.name,
      type: NotificationType.BID_OUTBID,
    });

    const dto = transformToDto(AuctionResponseDto, auction);

    this.notify(userId, dto, 'bidOutbidNotification');
  }

  public async notifyBidRefund(userId: number, auctionId: number) {
    const auction = await this.auctionService.getByIdWithDetails(auctionId);

    await this.repository.create({
      user: { id: userId },
      referenceId: auctionId,
      name: auction.userCard.card.name,
      type: NotificationType.BID_REFUND,
    });

    const dto = transformToDto(AuctionResponseDto, auction);

    this.notify(userId, dto, 'bidRefundNotification');
  }

  private notify<T>(userId: number, dto: T, event: string) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);
    if (socketIds.length === 0) return;

    this.appGateway.sendNotification(socketIds, event, dto);
  }

  public getAllByUserPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[Notification[], number]> {
    return this.repository.findAllByUserPaginated(userId, skip, take);
  }

  public async markAsRead(id: number): Promise<void> {
    await this.repository.markAsRead(id);
  }

  public async markAllAsRead(userId: number): Promise<void> {
    await this.repository.markAllAsRead(userId);
  }
}
