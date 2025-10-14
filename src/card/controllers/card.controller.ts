import { Controller } from '@nestjs/common';
import { CardService } from '../services/card.service';

@Controller('cards')
export class CardController {
  constructor(private cardService: CardService) {}
}
