import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Card, CardRarity, CardSource } from '../entities/cards/card.entity';
import { Location } from '../entities/cards/location.entity';
import { Episode } from '../entities/cards/episode.entity';
import axios from 'axios';
import { RMApiResponse, RMCharacter } from './types/rmApiResponse';

export default class CardSeeder implements Seeder {
  public async run(dataSource: DataSource) {
    const repository = dataSource.getRepository(Card);
    const API_URL = 'https://rickandmortyapi.com/api/character';

    try {
      await repository.query('TRUNCATE "cards" RESTART IDENTITY CASCADE;');

      const locations = await dataSource.getRepository(Location).find();
      const episodes = await dataSource.getRepository(Episode).find();

      const firstPage = await axios.get<RMApiResponse<RMCharacter>>(API_URL);
      const totalPages = firstPage.data.info.pages;

      const pageNumbers = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2,
      );
      const requests = pageNumbers.map((page) =>
        axios.get<RMApiResponse<RMCharacter>>(`${API_URL}?page=${page}`),
      );

      const responses = await Promise.all(requests);

      const allApiResults: RMCharacter[] = [
        ...firstPage.data.results,
        ...responses.flatMap((response) => response.data.results),
      ];

      const charactersToInsert = allApiResults.map((character) => {
        const location = locations.find(
          (loc) => loc.url === character.location.url,
        );

        const characterEpisodes = episodes.filter((ep) =>
          character.episode.includes(ep.url),
        );

        return {
          name: character.name,
          image: character.image,
          character_type: character.species,
          rarity: this.getRandomRarity(),
          active: true,
          source: CardSource.API,
          location: location,
          episodes: characterEpisodes,
        };
      });

      await repository.insert(charactersToInsert);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error(
          'Error fetching data from Rick and Morty API:',
          error.message,
        );
      } else {
        console.error('An error occurred during the seeding process:', error);
      }
    }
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
