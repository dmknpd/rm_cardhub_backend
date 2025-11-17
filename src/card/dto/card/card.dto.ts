import { PartialType } from '@nestjs/mapped-types';
import {
  MaxLength,
  IsOptional,
  IsUrl,
  IsEnum,
  IsNotEmpty,
  MinLength,
} from 'class-validator';
import {
  CardRarity,
  CharacterType,
} from 'src/database/entities/cards/card.entity';

export class CreateCardDto {
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  @MaxLength(100, { message: 'Name must be at most 100 characters' })
  name: string;

  @IsOptional()
  @IsUrl({}, { message: 'Image must be a valid URL' })
  image?: string;

  @IsOptional()
  @IsEnum(CharacterType, {
    message: `Character type must be one of: ${Object.values(CharacterType).join(', ')}`,
  })
  character_type?: CharacterType;

  @IsOptional()
  @IsEnum(CardRarity, {
    message: `Rarity must be one of: ${Object.values(CardRarity).join(', ')}`,
  })
  rarity?: CardRarity;
}

export class UpdateCardDto extends PartialType(CreateCardDto) {}
