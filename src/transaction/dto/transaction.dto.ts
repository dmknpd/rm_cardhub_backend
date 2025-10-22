import { IsNotEmpty, Min } from 'class-validator';

export class CreateDepositTransactionDto {
  @IsNotEmpty({ message: 'Card points is required' })
  @Min(1, { message: 'Card points must be at least 1' })
  cp: number;

  @IsNotEmpty({ message: 'Price is required' })
  @Min(1, { message: 'Price must be at least 1' })
  price: number;
}
