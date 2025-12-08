import {
  Catch,
  ArgumentsHost,
  Logger,
  WsExceptionFilter,
} from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ValidationException } from '../exceptions/validation.exception';

@Catch(WsException, ValidationException)
export class WsAllExceptionsFilter implements WsExceptionFilter {
  private readonly logger = new Logger(WsAllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const client = host.switchToWs().getClient<Socket>();

    let message: string | object = 'Unknown error';

    if (exception instanceof ValidationException) {
      message = exception.getResponse();
    } else if (exception instanceof WsException) {
      message = exception.getError();
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    this.logger.error('WS Exception:', message);

    client.emit('WsError', message);
  }
}
