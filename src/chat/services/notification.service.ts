import { Injectable } from '@nestjs/common';
import { UserSessionService } from './users-session.service';
import { Chat } from 'src/database/entities/chats/chat.entity';
import { NotificationGateway } from '../gateway/notification.gateway';
import { CardResponseDto } from 'src/card/dto/card/card-response.dto';
import { MessageResponseDto } from '../dto/message-response.dto';
import { Card } from 'src/database/entities/cards/card.entity';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

interface MessageNotificationData {
  shouldNotify: boolean;
  recipientSocketIds?: string[];
}

@Injectable()
export class NotificationService {
  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly notificationGateway: NotificationGateway,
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
  public notifyCardAcquired(userId: number, card: Card) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const cardDto = transformToDto(CardResponseDto, card);

    this.notificationGateway.sendNotification<Partial<CardResponseDto>>(
      socketIds,
      'cardAcquiredNotification',
      cardDto,
    );
  }

  public notifyCardRemoved(userId: number, card: Card) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const cardDto = transformToDto(CardResponseDto, card);

    this.notificationGateway.sendNotification<CardResponseDto>(
      socketIds,
      'cardRemovedNotification',
      cardDto,
    );
  }
}
