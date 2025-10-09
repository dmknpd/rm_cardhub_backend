// ваш global-validation.pipe.ts
import {
  ValidationPipe,
  BadRequestException,
  ValidationError,
} from '@nestjs/common';
import { ValidationErrors } from 'src/types/validation-errors';

//TODO: move to a common module
export const GlobalValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) => {
    // Format errors => { field: [messages] }
    const formattedErrors = errors.reduce((acc, error) => {
      if (error.constraints) {
        acc[error.property] = Object.values(error.constraints);
      }
      return acc;
    }, {}) as ValidationErrors;

    throw new BadRequestException({
      message: 'Validation failed',
      errors: formattedErrors,
    });
  },
});
