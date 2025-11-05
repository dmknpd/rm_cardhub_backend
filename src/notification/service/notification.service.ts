import { Injectable } from '@nestjs/common';

import { UserSessionService } from './users-session.service';
import { NotificationGateway } from '../gateway/notification.gateway';
import { CardResponseDto } from 'src/card/dto/card/card-response.dto';
import { MessageResponseDto } from '../../chat/dto/message-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CardSetResponseDto } from 'src/card/dto/card-set/card-set-response.dto';
import { CardService } from 'src/card/services/card.service';
import { CardSetService } from 'src/card/services/card-set.service';
import { MessageService } from 'src/chat/services/message.service';

@Injectable()
export class NotificationService {
  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly notificationGateway: NotificationGateway,
    private readonly cardService: CardService,
    private readonly cardSetService: CardSetService,
    private readonly messageService: MessageService,
  ) {}

  // --- Message ---
  public async notifyNewMessage(
    userId: number,
    chatId: number,
    messageId: number,
  ) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const card = await this.messageService.getById(messageId);
    const messageDto = transformToDto(MessageResponseDto, card);

    this.notificationGateway.sendNotification<{
      chatId: number;
      message: MessageResponseDto;
    }>(socketIds, 'newMessageNotification', { chatId, message: messageDto });
  }

  // --- Cards ---
  public async notifyCardAcquired(userId: number, cardId: number) {
    const socketIds = this.userSessionService.getSocketIdsForUser(userId);

    if (socketIds.length === 0) return;

    const card = await this.cardService.getById(cardId);
    const cardDto = transformToDto(CardResponseDto, card);

    this.notificationGateway.sendNotification<CardResponseDto>(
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
