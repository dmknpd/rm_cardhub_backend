import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

//TODO: move to a common module
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const errorResponse = exception.getResponse() as {
      message?: string;
      errors?: string[];
    };
    console.log(errorResponse);
    response.json({
      message: errorResponse.message,
      errors: errorResponse.errors,
    });
  }
}
