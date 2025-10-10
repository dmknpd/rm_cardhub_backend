import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ResponseFormat } from '../types/response-format';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    //TODO: improve types
    const errorResponse = exception.getResponse() as ResponseFormat;

    const formatted: ResponseFormat = {
      message: errorResponse.message,
      errors: errorResponse.errors,
    };

    response.json(formatted);
  }
}
