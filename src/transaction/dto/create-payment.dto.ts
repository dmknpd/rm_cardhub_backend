import { IsNotEmpty, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsNotEmpty({ message: 'Quantity is required' })
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}
