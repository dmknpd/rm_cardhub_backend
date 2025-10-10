import { HttpStatus } from '@nestjs/common';
import { BaseAppException } from './base-app.exception';

export class AlreadyExistsException extends BaseAppException {
  constructor(resource: string, field?: string) {
    const message = `${resource} already exists`;

    const errors = field
      ? { [field]: [`This ${field} is already taken`] }
      : undefined;

    super(message, HttpStatus.CONFLICT, errors);
  }
}
