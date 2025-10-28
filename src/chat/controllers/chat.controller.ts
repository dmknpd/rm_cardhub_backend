import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';
import { Chat } from 'src/database/entities/chats/chat.entity';
import { ChatService } from '../services/chat.service';
import { ChatResponseDto } from '../dto/chat-response.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SuccessResponse } from 'src/common/types/success-response';
import { CreateChatDto } from '../dto/chat.dto';
import { UserRole } from 'src/database/entities/users/user.entity';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('chats')
export class ChatController extends AbstractController<
  Chat,
  ChatService,
  ChatResponseDto
> {
  constructor(chatService: ChatService) {
    super(chatService, ChatResponseDto, 'Chat');
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Body() dto: CreateChatDto,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<ChatResponseDto>> {
    const newChat = await this.service.createChat(userId, dto.targetUserId);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, newChat, role),
    };
  }
}
