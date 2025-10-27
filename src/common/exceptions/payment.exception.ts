import { HttpStatus } from '@nestjs/common';

import { AbstractException } from './abstract.exception';

abstract class PaymentException extends AbstractException {
  constructor(message: string = 'Payment error', error: unknown) {
    const { errorMessage, status } = getPaymentErrorAndStatus(error);

    super(`${message}: ${errorMessage}`, status);
  }
}

export class PaypalException extends PaymentException {
  constructor(error: unknown) {
    super(`PayPal error`, error);
  }
}

export class StripeException extends PaymentException {
  constructor(error: unknown) {
    super(`Stripe error`, error);
  }
}

function getPaymentErrorAndStatus(error: unknown): {
  errorMessage: string;
  status: HttpStatus;
} {
  if (error instanceof Error) {
    const status =
      error['statusCode'] >= 500
        ? HttpStatus.BAD_GATEWAY
        : HttpStatus.BAD_REQUEST;

    return { errorMessage: error.message, status };
  }

  if (typeof error === 'string') {
    return { errorMessage: error, status: HttpStatus.BAD_REQUEST };
  }

  return {
    errorMessage: 'An unknown error occurred',
    status: HttpStatus.BAD_REQUEST,
  };
}
