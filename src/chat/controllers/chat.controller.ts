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
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { CreateChatDto } from '../dto/chat.dto';
import { UserRole } from 'src/database/entities/users/user.entity';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Body() dto: CreateChatDto,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<ChatResponseDto>> {
    const newChat = await this.chatService.createChat(userId, dto.targetUserId);

    return {
      message: `Chat created successfully`,
      data: transformToDto(ChatResponseDto, newChat, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getUserChatsPaginated(
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<PaginatedSuccessResponse<ChatResponseDto>> {
    const skip = (page - 1) * limit;

    const [userChats, total] = await this.chatService.getUserChatsPaginated(
      userId,
      skip,
      limit,
    );

    return {
      message: 'Chats fetched successfully',
      data: transformToDto(ChatResponseDto, userChats, role),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':userChatId')
  public async getUserChatById(
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Param('userChatId') userChatId: number,
  ): Promise<SuccessResponse<ChatResponseDto>> {
    const userChat = await this.chatService.getUserChatWithMessages(
      userId,
      userChatId,
    );

    return {
      message: `Chat fetched successfully`,
      data: transformToDto(ChatResponseDto, userChat, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':userChatId')
  public async deleteCardFromUser(
    @CurrentUser('userId') userId: number,
    @Param('userChatId') userChatId: number,
  ): Promise<SuccessResponse> {
    await this.chatService.deleteUserChat(userId, userChatId);

    return {
      message: `Chat deleted successfully`,
    };
  }
}
