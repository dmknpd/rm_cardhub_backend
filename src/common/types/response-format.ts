import { ValidationErrors } from './validation-errors';

export interface ResponseFormat {
  message: string;
  accessToken?: string;
  errors?: ValidationErrors;
}
