import { HttpStatus } from '@nestjs/common';
import { BaseAppException } from './base-app.exception';
import { ValidationErrors } from '../types/validation-errors';

export class ValidationException extends BaseAppException {
  constructor(errors: ValidationErrors) {
    const message = 'Validation failed';

    super(message, HttpStatus.BAD_REQUEST, errors);
  }
}
