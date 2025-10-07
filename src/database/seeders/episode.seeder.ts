import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Episode } from '../entities/cards/episode.entity';
import axios from 'axios';

import { RMApiResponse, RMEpisode } from './types/rmApiResponse';

export default class EpisodeSeeder implements Seeder {
  public async run(dataSource: DataSource) {
    const repository = dataSource.getRepository(Episode);
    const API_URL = 'https://rickandmortyapi.com/api/episode';

    try {
      await repository.query('TRUNCATE "episodes" RESTART IDENTITY CASCADE;');

      const firstPage = await axios.get<RMApiResponse<RMEpisode>>(API_URL);
      const totalPages = firstPage.data.info.pages;

      const pageNumbers = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2,
      );
      const requests = pageNumbers.map((page) =>
        axios.get<RMApiResponse<RMEpisode>>(`${API_URL}?page=${page}`),
      );

      const responses = await Promise.all(requests);

      const allApiResults: RMEpisode[] = [
        ...firstPage.data.results,
        ...responses.flatMap((response) => response.data.results),
      ];

      const episodesToInsert = allApiResults.map((episode) => ({
        name: episode.name,
        air_date: new Date(episode.air_date),
        episode: episode.episode,
        url: episode.url,
      }));

      await repository.insert(episodesToInsert);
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
}
