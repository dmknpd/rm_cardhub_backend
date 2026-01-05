import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ChatService } from '../services/chat.service';
import { ChatResponseDto } from '../dto/chat-response.dto';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { CreateChatDto } from '../dto/chat.dto';
import { UserRole } from 'src/database/entities/users/user.entity';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { MessageService } from '../services/message.service';
import { MessageResponseDto } from '../dto/message-response.dto';

@Controller('chats')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Body() dto: CreateChatDto,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<ChatResponseDto>> {
    const newChat = await this.chatService.createChat(userId, dto.targetUserId);

    return {
      message: 'Chat created successfully',
      data: transformToDto(ChatResponseDto, newChat, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getUserChats(
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Query('search') search?: string,
  ): Promise<SuccessResponse<ChatResponseDto>> {
    const userChats = await this.chatService.getUserChats(userId, search);
    console.log(search);
    return {
      message: 'User Chats fetched successfully',
      data: transformToDto(ChatResponseDto, userChats, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':chatId')
  public async deleteChat(
    @CurrentUser('userId') userId: number,
    @Param('chatId') chatId: number,
  ): Promise<SuccessResponse> {
    await this.chatService.deleteUserChat(chatId, userId);

    return {
      message: `Chat deleted successfully`,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':chatId/messages')
  public async getChatMessagesSearchPaginated(
    @Param('chatId') chatId: number,
    @CurrentUser('role') role: UserRole,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search: string,
  ): Promise<PaginatedSuccessResponse<MessageResponseDto>> {
    const skip = (page - 1) * limit;

    const [messages, total] =
      await this.messageService.getChatMessagesWithSearch(
        chatId,
        skip,
        limit,
        search,
      );

    return {
      message: 'Messages fetched successfully',
      data: transformToDto(MessageResponseDto, messages, role),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }
}
