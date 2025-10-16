import { IsNotEmpty } from 'class-validator';

export class AddCardToUserDto {
  @IsNotEmpty({ message: 'Card id is required' })
  cardId: number;
}
