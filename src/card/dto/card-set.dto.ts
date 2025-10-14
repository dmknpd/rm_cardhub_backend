import { Type } from 'class-transformer';
import {
  MaxLength,
  IsNotEmpty,
  IsInt,
  IsArray,
  ArrayMinSize,
} from 'class-validator';

export class CreateCardSetDto {
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(100, { message: 'Name must be at most 100 characters' })
  name: string;

  @IsNotEmpty({ message: 'Bonus Rating is required' })
  @Type(() => Number)
  @IsInt({ message: 'Bonus Rating must be an integer' })
  bonus_rating: number;

  @IsNotEmpty({ message: 'Card IDs is required' })
  @Type(() => Number)
  @IsArray({ message: 'Card IDs must be an array' })
  @ArrayMinSize(1, { message: 'At least one card ID is required' })
  @IsInt({ each: true, message: 'Each card ID must be an integer' })
  cardIds: number[];
}
