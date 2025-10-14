import { plainToInstance, ClassConstructor } from 'class-transformer';

export function transformToDto<T, V>(
  dtoClass: ClassConstructor<T>,
  data: V,
  role?: string,
): T {
  const options = {
    excludeExtraneousValues: true,
    groups: role ? [role] : undefined,
  };

  return plainToInstance(dtoClass, data, options);
}
