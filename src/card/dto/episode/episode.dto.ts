import { IsDate, IsNotEmpty, Matches, MaxLength } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateEpisodeDto {
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(255, { message: 'Name must be at most 255 characters' })
  name: string;

  @IsNotEmpty({ message: 'Air date is required' })
  @IsDate({ message: 'Air date must be a valid date' })
  air_date: Date;

  @IsNotEmpty({ message: 'Episode is required' })
  @Matches(/^S\d{2}E\d{2}$/, {
    message: 'Episode must be in format S01E01',
  })
  episode: string;
}

export class UpdateEpisodeDto extends PartialType(CreateEpisodeDto) {}
