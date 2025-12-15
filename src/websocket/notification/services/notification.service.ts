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

@Injectable()
export class NotificationService {
  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly appGateway: AppGateway,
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

    const message = await this.messageService.getByIdWithSender(messageId);
    const messageDto = transformToDto(MessageResponseDto, message);

    this.appGateway.sendNotification<{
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

    this.appGateway.sendNotification<CardResponseDto>(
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

    this.appGateway.sendNotification<CardResponseDto>(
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

    this.appGateway.sendNotification<CardSetResponseDto>(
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

    this.appGateway.sendNotification<CardSetResponseDto>(
      socketIds,
      'cardSetBroken',
      cardSetDto,
    );
  }
}
