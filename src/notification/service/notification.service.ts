import { Injectable } from '@nestjs/common';

import { UserSessionService } from './users-session.service';
import { Chat } from 'src/database/entities/chats/chat.entity';
import { NotificationGateway } from '../gateway/notification.gateway';
import { CardResponseDto } from 'src/card/dto/card/card-response.dto';
import { MessageResponseDto } from '../../chat/dto/message-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CardSetResponseDto } from 'src/card/dto/card-set/card-set-response.dto';
import { CardService } from 'src/card/services/card.service';
import { CardSetService } from 'src/card/services/card-set.service';

interface MessageNotificationData {
  shouldNotify: boolean;
  recipientSocketIds?: string[];
}

@Injectable()
export class NotificationService {
  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly notificationGateway: NotificationGateway,
    private readonly cardService: CardService,
    private readonly cardSetService: CardSetService,
  ) {}

  getChatNotificationSockets(
    chat: Chat,
    senderId: number,
    chatId: number,
  ): MessageNotificationData {
    const targetUser = chat.users.find((u) => u.id !== senderId);
    if (!targetUser) {
      return { shouldNotify: false };
    }

    const userSessions = this.userSessionService.getUserSessions(targetUser.id);

    if (!userSessions) {
      return { shouldNotify: false };
    }

    const recipientSockets = Array.from(userSessions.entries())
      .filter(([, session]) => session.currentChatId !== chatId)
      .map(([socketId]) => socketId);

    if (recipientSockets.length === 0) {
      return { shouldNotify: false };
    }

    return { shouldNotify: true, recipientSocketIds: recipientSockets };
  }

  public notifyNewMessage(
    socketIds: string[],
    chatId: number,
    message: MessageResponseDto,
  ) {
    this.notificationGateway.sendNotification<{
      chatId: number;
      message: MessageResponseDto;
    }>(socketIds, 'newMessageNotification', { chatId, message });
  }

  // --- Cards ---
  public async notifyCardAcquired(userId: number, cardId: number) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const card = await this.cardService.getById(cardId);
    const cardDto = transformToDto(CardResponseDto, card);

    this.notificationGateway.sendNotification<Partial<CardResponseDto>>(
      socketIds,
      'cardAcquiredNotification',
      cardDto,
    );
  }

  public async notifyCardRemoved(userId: number, cardId: number) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const card = await this.cardService.getById(cardId);
    const cardDto = transformToDto(CardResponseDto, card);

    this.notificationGateway.sendNotification<CardResponseDto>(
      socketIds,
      'cardRemovedNotification',
      cardDto,
    );
  }

  // --- Card Sets ---
  public async notifyCardSetCompleted(userId: number, cardSetId: number) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);
    const cardSetDto = transformToDto(CardSetResponseDto, cardSet);

    this.notificationGateway.sendNotification<CardSetResponseDto>(
      socketIds,
      'cardSetCompleted',
      cardSetDto,
    );
  }

  public async notifyCardSetBroken(userId: number, cardSetId: number) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const cardSet = await this.cardSetService.getCardSetWithCards(cardSetId);
    const cardSetDto = transformToDto(CardSetResponseDto, cardSet);

    this.notificationGateway.sendNotification<CardSetResponseDto>(
      socketIds,
      'cardSetBroken',
      cardSetDto,
    );
  }
}
