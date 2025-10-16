import { IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateLocationDto {
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(255, { message: 'Name must be at most 255 characters' })
  name: string;

  @IsOptional()
  @MaxLength(100, { message: 'Type must be at most 100 characters' })
  type?: string;

  @IsOptional()
  @MaxLength(100, { message: 'Dimension must be at most 100 characters' })
  dimension?: string;
}

export class UpdateLocationDto extends PartialType(CreateLocationDto) {}
