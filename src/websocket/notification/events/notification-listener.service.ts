import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  CARD_ACQUIRED_EVENT,
  CARD_OWNER_CHANGED_EVENT,
  CARD_REMOVED_EVENT,
  CARD_SET_BROKEN_EVENT,
  CARD_SET_COMPLETED_EVENT,
} from 'src/card/events/card-emitter.service';
import { NotificationService } from '../services/notification.service';
import { NEW_MESSAGE_EVENT } from 'src/websocket/events/gateway-emitter.service';
import {
  AUCTION_CANCEL_EVENT,
  AUCTION_END_EVENT,
  AUCTION_START_EVENT,
  BID_OUTBID_EVENT,
  BID_REFUND_EVENT,
} from 'src/auction/events/auction-emitter.service';

@Injectable()
export class NotificationListenerService {
  private readonly logger = new Logger(NotificationListenerService.name);

  constructor(private readonly notificationService: NotificationService) {}

  // --- Message ---
  @OnEvent(NEW_MESSAGE_EVENT)
  public async handleNewMessage(payload: {
    userId: number;
    chatId: number;
    messageId: number;
  }) {
    const { userId, chatId, messageId } = payload;

    try {
      await this.notificationService.notifyNewMessage(
        userId,
        chatId,
        messageId,
      );

      this.logger.log(
        `Sent new message notification to user ${userId} for message ${messageId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send new message notification for user ${userId}, message ${messageId}`,
        error,
      );
    }
  }

  // --- Card ---
  @OnEvent(CARD_ACQUIRED_EVENT)
  public async handleCardAcquired(payload: { userId: number; cardId: number }) {
    const { userId, cardId } = payload;

    try {
      await this.notificationService.notifyCardAcquired(userId, cardId);

      this.logger.log(
        `Sent card acquired notification to user ${userId} for card ${cardId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send card acquired notification for user ${userId}, card ${cardId}`,
        error,
      );
    }
  }

  @OnEvent(CARD_REMOVED_EVENT)
  public async handleCardRemoved(payload: { userId: number; cardId: number }) {
    const { userId, cardId } = payload;

    try {
      await this.notificationService.notifyCardRemoved(userId, cardId);

      this.logger.log(
        `Sent card removed notification to user ${userId} for card ${cardId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send card removed notification for user ${userId}, card ${cardId}`,
        error,
      );
    }
  }

  @OnEvent(CARD_OWNER_CHANGED_EVENT)
  public async handleCardOwnerChanged(payload: {
    cardId: number;
    oldOwnerId: number;
    newOwnerId: number;
  }) {
    const { cardId, oldOwnerId, newOwnerId } = payload;

    try {
      await Promise.all([
        this.notificationService.notifyCardRemoved(oldOwnerId, cardId),
        this.notificationService.notifyCardAcquired(newOwnerId, cardId),
      ]);

      this.logger.log(
        `Sent card owner change notifications for card ${cardId}: ${oldOwnerId} → ${newOwnerId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send card owner change notification for card ${cardId}`,
        error,
      );
    }
  }

  // --- Card Set ---
  @OnEvent(CARD_SET_COMPLETED_EVENT)
  public async handleCardSetCompleted(payload: {
    userId: number;
    cardSetId: number;
  }) {
    const { userId, cardSetId } = payload;

    try {
      await this.notificationService.notifyCardSetCompleted(userId, cardSetId);

      this.logger.log(
        `Sent card set completed notification to user ${userId} for set "${cardSetId}"`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send card set completed notification for user ${userId}, set ${cardSetId}`,
        error,
      );
    }
  }

  @OnEvent(CARD_SET_BROKEN_EVENT)
  public async handleCardSetBroken(payload: {
    userId: number;
    cardSetId: number;
  }) {
    const { userId, cardSetId } = payload;

    try {
      await this.notificationService.notifyCardSetBroken(userId, cardSetId);

      this.logger.log(
        `Sent card set broken notification to user ${userId} for set "${cardSetId}"`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send card set broken notification for user ${userId}, set ${cardSetId}`,
        error,
      );
    }
  }

  // --- Auctions ---
  @OnEvent(AUCTION_START_EVENT)
  public async handleAuctionStart(auctionId: number) {
    try {
      await this.notificationService.notifyAuctionStart(auctionId);

      this.logger.log(
        `Sent auction start notification to users for auction ${auctionId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send auction start notification for auction ${auctionId}`,
        error,
      );
    }
  }

  @OnEvent(AUCTION_END_EVENT)
  public async handleAuctionEnd(auctionId: number) {
    try {
      await this.notificationService.notifyAuctionEndedOwner(auctionId);

      this.logger.log(
        `Sent auction ended notification to owner for auction ${auctionId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send auction ended notification for auction ${auctionId}`,
        error,
      );
    }
  }

  @OnEvent(AUCTION_CANCEL_EVENT)
  public async handleAuctionCancel(auctionId: number) {
    try {
      await this.notificationService.notifyAuctionCanceledOwner(auctionId);

      this.logger.log(
        `Sent auction canceled notification to owner for auction ${auctionId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send auction canceled notification for auction ${auctionId}`,
        error,
      );
    }
  }

  // --- Bids ---
  @OnEvent(BID_OUTBID_EVENT)
  public async handleBidOutbid(payload: { auctionId: number; userId: number }) {
    const { auctionId, userId } = payload;

    try {
      await this.notificationService.notifyBidOutbid(userId, auctionId);

      this.logger.log(
        `Sent bid outbid notification to user ${userId} for auction "${auctionId}"`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send bid outbid notification for user ${userId}, auction "${auctionId}"`,
        error,
      );
    }
  }

  @OnEvent(BID_REFUND_EVENT)
  public async handleBidRefund(payload: { auctionId: number; userId: number }) {
    const { auctionId, userId } = payload;

    try {
      await this.notificationService.notifyBidRefund(userId, auctionId);

      this.logger.log(
        `Sent bid refund notification to user ${userId} for auction "${auctionId}"`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send bid refund notification for user ${userId}, auction "${auctionId}"`,
        error,
      );
    }
  }
}
