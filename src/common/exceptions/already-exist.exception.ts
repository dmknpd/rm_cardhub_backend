import { HttpStatus } from '@nestjs/common';

import { AbstractException } from './abstract.exception';

export class AlreadyExistsException extends AbstractException {
  constructor(resource: string, field?: string) {
    const message = `${resource} already exists`;

    const errors = field
      ? { [field]: [`This ${field} is already taken`] }
      : undefined;

    super(message, HttpStatus.CONFLICT, errors);
  }
}
