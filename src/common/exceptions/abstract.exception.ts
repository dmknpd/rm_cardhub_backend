import { HttpException, HttpStatus } from '@nestjs/common';

import { ValidationErrors } from '../types/validation-errors';
import { ExceptionResponse } from '../types/exception-response';

export abstract class AbstractException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus,
    errors?: ValidationErrors,
  ) {
    const response: ExceptionResponse = {
      message,
      errors,
    };

    super(response, statusCode);
  }
}
