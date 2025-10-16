import { IsNotEmpty } from 'class-validator';

export class UserCardDto {
  @IsNotEmpty({ message: 'Card id is required' })
  cardId: number;
}
