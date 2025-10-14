import { plainToInstance, ClassConstructor } from 'class-transformer';
import { UserRole } from 'src/database/entities/users/user.entity';

export function transformToDto<T, V>(
  dtoClass: ClassConstructor<T>,
  data: V,
  role?: UserRole,
): T {
  const options = {
    excludeExtraneousValues: true,
    groups: role ? [role] : [UserRole.USER],
  };

  return plainToInstance(dtoClass, data, options);
}
