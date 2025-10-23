import { IsNotEmpty, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsNotEmpty({ message: 'Amount is required' })
  @Min(1, { message: 'Amount must be at least 1' })
  amount: number;
}
