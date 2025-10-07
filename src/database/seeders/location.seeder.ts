import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Location } from '../entities/cards/location.entity';
import axios from 'axios';

import { RMApiResponse, RMLocation } from './types/rmApiResponse';

export default class LocationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Location);
    const API_URL = 'https://rickandmortyapi.com/api/location';

    try {
      await repository.query('TRUNCATE "locations" RESTART IDENTITY CASCADE;');

      const firstPage = await axios.get<RMApiResponse<RMLocation>>(API_URL);
      const totalPages = firstPage.data.info.pages;

      const pageNumbers = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2,
      );
      const requests = pageNumbers.map((page) =>
        axios.get<RMApiResponse<RMLocation>>(`${API_URL}?page=${page}`),
      );

      const responses = await Promise.all(requests);

      const allApiResults: RMLocation[] = [
        ...firstPage.data.results,
        ...responses.flatMap((response) => response.data.results),
      ];

      const locationsToInsert = allApiResults.map((location) => ({
        name: location.name,
        type: location.type,
        dimension: location.dimension,
        url: location.url,
      }));

      await repository.insert(locationsToInsert);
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
