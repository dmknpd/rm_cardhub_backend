import { Seeder } from 'typeorm-extension';
import { ObjectLiteral, Repository } from 'typeorm';
import axios from 'axios';

import { RMApiResponse } from './types/rmApiResponse';
import dataSource from '../datasource';

export abstract class AbstractApiSeeder<
  ApiType,
  EntityType extends ObjectLiteral,
> implements Seeder
{
  protected dataSource = dataSource;
  protected abstract repository: Repository<EntityType>;

  protected apiBaseUrl: string = 'https://rickandmortyapi.com/api';
  protected abstract apiEndpoint: string;

  protected abstract transformToEntity(data: ApiType): EntityType;

  public async run(): Promise<void> {
    const apiUrl: string = this.apiBaseUrl + this.apiEndpoint;

    try {
      await this.repository.query(
        `TRUNCATE "${this.repository.metadata.tableName}" RESTART IDENTITY CASCADE;`,
      );

      const firstPage = await axios.get<RMApiResponse<ApiType>>(apiUrl);
      const totalPages = firstPage.data.info.pages;

      const pageNumbers = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2,
      );
      const requests = pageNumbers.map((page) =>
        axios.get<RMApiResponse<ApiType>>(`${apiUrl}?page=${page}`),
      );

      const responses = await Promise.all(requests);

      const allApiResults: ApiType[] = [
        ...firstPage.data.results,
        ...responses.flatMap((response) => response.data.results),
      ];

      const entities: EntityType[] = [];
      for (const item of allApiResults) {
        entities.push(this.transformToEntity(item));
      }

      for (const entity of entities) {
        await this.repository.save(entity);
      }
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
