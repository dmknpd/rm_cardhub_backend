import { IsNotEmpty, IsOptional, Min } from 'class-validator';

export class CreateAuctionDto {
  @IsNotEmpty({ message: 'Start price is required' })
  @Min(1, { message: 'Start price must be at least 1' })
  start_price: number;

  @IsNotEmpty({ message: 'Min bid step is required' })
  @Min(1, { message: 'Min bid step must be at least 1' })
  min_bid_step: number;

  @IsOptional()
  @Min(1, { message: 'Max bid must be at least 1' })
  max_bid?: number;

  @IsOptional()
  @Min(60, { message: 'Min duration must be at least 60 second' })
  min_duration_seconds: number;

  @IsOptional()
  @Min(1, { message: 'Min extension must be at least 1 second' })
  extension_seconds?: number;

  @IsNotEmpty({ message: 'User Card id is required' })
  userCardId: number;
}
