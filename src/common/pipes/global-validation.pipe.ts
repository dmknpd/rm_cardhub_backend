import { ValidationPipe, ValidationError } from '@nestjs/common';
import { ValidationErrors } from 'src/common/types/validation-errors';
import { ValidationException } from '../exceptions/validation.exception';

export const GlobalValidationPipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) => {
    // Format errors => { field: [messages] }
    const formattedErrors = errors.reduce((acc, error) => {
      if (error.constraints) {
        acc[error.property] = Object.values(error.constraints);
      }
      return acc;
    }, {} as ValidationErrors);

    throw new ValidationException(formattedErrors);
  },
  transformOptions: {
    enableImplicitConversion: true,
  },
});
