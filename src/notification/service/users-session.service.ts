import { Injectable, Logger } from '@nestjs/common';

import { UserService } from 'src/user/services/user.service';

interface UserSession {
  currentChatId: number | null;
}

@Injectable()
export class UserSessionService {
  constructor(private readonly userService: UserService) {}

  private readonly logger = new Logger(UserSessionService.name);

  private usersSessions = new Map<number, Map<string, UserSession>>();
  private socketToUser = new Map<string, number>();

  public getOnlineUsers() {
    return Array.from(this.usersSessions.keys()).map((userId) => ({ userId }));
  }

  public addUserSocket(userId: number, socketId: string) {
    if (!this.usersSessions.has(userId)) {
      this.usersSessions.set(userId, new Map<string, UserSession>());
    }

    const userSessions = this.usersSessions.get(userId);

    if (userSessions) {
      userSessions.set(socketId, { currentChatId: null });
    }

    this.socketToUser.set(socketId, userId);

    this.logger.log(`User ${userId} connected on socket ${socketId}`);
  }

  public async clearSessionBySocket(socketId: string) {
    const userId = this.socketToUser.get(socketId);
    if (!userId) return;

    const userSessions = this.usersSessions.get(userId);
    if (!userSessions) return;

    userSessions.delete(socketId);

    if (userSessions.size === 0) {
      this.usersSessions.delete(userId);
      await this.updateLastVisit(userId);
    }

    this.socketToUser.delete(socketId);
    this.logger.log(`Removed socket ${socketId} for user ${userId}`);
  }

  public async updateLastVisit(userId: number) {
    await this.userService.updateLastVisit(userId);
    this.logger.log(`User ${userId} last visit updated`);
  }

  getUserSessions(userId: number) {
    return this.usersSessions.get(userId);
  }

  getSocketIdsForUser(userId: number): string[] {
    const sessions = this.getUserSessions(userId);

    if (!sessions) {
      return [];
    }

    return Array.from(sessions.keys());
  }
}
