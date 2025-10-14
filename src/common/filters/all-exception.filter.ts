import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ExceptionResponse } from '../types/exception-response';

@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status: HttpStatus;
    let formatted: ExceptionResponse;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const errorResponse = exception.getResponse() as ExceptionResponse;

      formatted = {
        message: errorResponse.message,
        errors: errorResponse.errors,
      };
    } else {
      this.logger.error('Unhandled exception occurred', exception);

      status = HttpStatus.INTERNAL_SERVER_ERROR;
      formatted = {
        message: 'Internal server error',
      };
    }

    response.status(status).json(formatted);
  }
}
