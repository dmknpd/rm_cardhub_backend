import { PartialType } from '@nestjs/mapped-types';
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

  @IsNotEmpty({ message: 'Card ids is required' })
  @IsArray({ message: 'Card ids must be an array' })
  @ArrayMinSize(1, { message: 'At least one card id is required' })
  @IsInt({ each: true, message: 'Each card id must be an integer' })
  cardsId: number[];
}

export class UpdateCardSetDto extends PartialType(CreateCardSetDto) {}
