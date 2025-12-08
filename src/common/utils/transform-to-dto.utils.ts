import { plainToInstance, ClassConstructor } from 'class-transformer';

import { UserRole } from 'src/database/entities/users/user.entity';

export function transformToDto<T, V>(
  dtoClass: ClassConstructor<T>,
  data: V,
  role?: UserRole,
  isOwnProfile?: boolean,
): T {
  const groups: (UserRole | 'owner')[] = [role || UserRole.USER];

  if (isOwnProfile) {
    groups.push('owner');
  }

  const options = {
    excludeExtraneousValues: true,
    groups,
  };

  return plainToInstance(dtoClass, data, options);
}
