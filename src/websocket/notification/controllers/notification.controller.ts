import {
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { NotificationResponseDto } from '../dto/notification-response.dto';
import { NotificationService } from '../services/notification.service';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly service: NotificationService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getUserNotificationsPaginated(
    @CurrentUser('userId') userId: number,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<PaginatedSuccessResponse<NotificationResponseDto>> {
    const skip = (page - 1) * limit;

    const [userNotifications, total] = await this.service.getAllByUserPaginated(
      userId,
      skip,
      limit,
    );
    return {
      message: 'User Notifications fetched successfully',
      data: transformToDto(NotificationResponseDto, userNotifications),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/read')
  public async markAsRead(
    @CurrentUser('userId') userId: number,
    @Param('id') notificationId: number,
  ): Promise<SuccessResponse> {
    await this.service.markAsRead(notificationId);
    return { message: 'Notification marked as read' };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('read-all')
  public async markAllAsRead(
    @CurrentUser('userId') userId: number,
  ): Promise<SuccessResponse> {
    await this.service.markAllAsRead(userId);
    return { message: 'All notifications marked as read' };
  }
}
