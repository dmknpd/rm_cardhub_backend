import { Exclude, Expose } from 'class-transformer';
import { NotificationType } from 'src/database/entities/notifications/notification.entity';

@Exclude()
export class NotificationResponseDto {
  @Expose()
  id: number;

  @Expose()
  referenceId: number;

  @Expose()
  name?: string;

  @Expose()
  type: NotificationType;

  @Expose()
  isRead: boolean;

  @Expose()
  created_at: Date;
}
