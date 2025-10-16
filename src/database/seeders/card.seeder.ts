import { Repository } from 'typeorm';
import { Card, CardRarity, CardSource } from '../entities/cards/card.entity';
import { Location } from '../entities/cards/location.entity';
import { Episode } from '../entities/cards/episode.entity';
import { AbstractApiSeeder } from './abstract-api.seeder';
import { RMCharacter } from './types/rmApiResponse';

export default class CardSeeder extends AbstractApiSeeder<RMCharacter, Card> {
  protected repository: Repository<Card> = this.dataSource.getRepository(Card);
  protected apiEndpoint = '/character';

  private locations: Location[];
  private episodes: Episode[];

  public async run(): Promise<void> {
    this.locations = await this.dataSource.getRepository(Location).find();
    this.episodes = await this.dataSource.getRepository(Episode).find();

    await super.run();
  }

  protected transformToEntity(character: RMCharacter): Card {
    const location = this.locations.find(
      (loc) => loc.name === character.location.name,
    );

    const characterEpisodes = this.episodes.filter((ep) =>
      character.episode.includes(ep.name),
    );

    const card = new Card();
    card.name = character.name;
    card.image = character.image;
    card.character_type = character.species;
    card.rarity = this.getRandomRarity();
    card.active = true;
    card.source = CardSource.API;
    card.location = location!;
    card.episodes = characterEpisodes;

    return card;
  }

  private getRandomRarity(): CardRarity {
    const rarities = [
      CardRarity.COMMON,
      CardRarity.RARE,
      CardRarity.EPIC,
      CardRarity.LEGENDARY,
    ];
    return rarities[Math.floor(Math.random() * rarities.length)];
  }
}
