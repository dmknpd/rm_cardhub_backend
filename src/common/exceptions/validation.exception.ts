import { HttpStatus } from '@nestjs/common';

import { AbstractException } from './abstract.exception';
import { ValidationErrors } from '../types/validation-errors';

export class ValidationException extends AbstractException {
  constructor(errors: ValidationErrors) {
    const message = 'Validation failed';

    super(message, HttpStatus.BAD_REQUEST, errors);
  }
}
