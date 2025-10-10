import { ValidationErrors } from './validation-errors';

export interface ExceptionResponse {
  message: string;
  errors?: ValidationErrors;
}
