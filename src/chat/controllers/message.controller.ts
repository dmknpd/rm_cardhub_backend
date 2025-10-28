import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MessageService } from '../services/message.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/database/entities/users/user.entity';
import { SuccessResponse } from 'src/common/types/success-response';
import { MessageResponseDto } from '../dto/message-response.dto';
import { UpdateMessageDto } from '../dto/message.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('chats/:chatId/messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  public async createMessage(
    @Param('chatId') chatId: number,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Body() dto: UpdateMessageDto,
  ): Promise<SuccessResponse<MessageResponseDto>> {
    const updated = await this.messageService.createMessage(
      chatId,
      userId,
      dto.content,
    );

    return {
      message: `Message created successfully`,
      data: transformToDto(MessageResponseDto, updated, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':messageId')
  public async updateMessage(
    @Param('chatId') chatId: number,
    @Param('messageId') messageId: number,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Body() dto: UpdateMessageDto,
  ): Promise<SuccessResponse<MessageResponseDto>> {
    const updated = await this.messageService.updateMessage(
      chatId,
      userId,
      messageId,
      dto.content,
    );

    return {
      message: `Message updated successfully`,
      data: transformToDto(MessageResponseDto, updated, role),
    };
  }
}
