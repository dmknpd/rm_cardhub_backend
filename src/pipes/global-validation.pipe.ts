import {
  ValidationPipe,
  BadRequestException,
  ValidationError,
} from '@nestjs/common';

//TODO: move to a common module
export const GlobalValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) => {
    const formattedErrors = errors.flatMap((error) => {
      if (!error.constraints) return [];
      return Object.values(error.constraints).map((message) => ({
        field: error.property,
        message,
      }));
    });
    return new BadRequestException(formattedErrors);
  },
});
