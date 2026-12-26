import { Seeder } from 'typeorm-extension';
import { ObjectLiteral, Repository } from 'typeorm';
import axios, { AxiosError } from 'axios';

import { RMApiResponse } from './types/rmApiResponse';
import dataSource from '../datasource';

const MAX_RETRIES = 5;
const BASE_RETRY_DELAY_MS = 1000;
const REQUEST_DELAY_MS = 500;

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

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
      const firstPage = await this.fetchPage<ApiType>(apiUrl);
      const totalPages = firstPage.info.pages;

      const allApiResults: ApiType[] = [...firstPage.results];

      for (let page = 2; page <= totalPages; page++) {
        await sleep(REQUEST_DELAY_MS);
        const pageData = await this.fetchPage<ApiType>(
          `${apiUrl}?page=${page}`,
        );
        allApiResults.push(...pageData.results);
      }

      await this.repository.query(
        `TRUNCATE "${this.repository.metadata.tableName}" RESTART IDENTITY CASCADE;`,
      );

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
      throw error;
    }
  }

  private async fetchPage<T>(url: string): Promise<RMApiResponse<T>> {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await axios.get<RMApiResponse<T>>(url);
        return response.data;
      } catch (error) {
        if (!this.isRetryable(error) || attempt > MAX_RETRIES) {
          throw error;
        }

        const retryAfter = this.parseRetryAfter(error as AxiosError);
        const delay =
          retryAfter ?? BASE_RETRY_DELAY_MS * 2 ** (attempt - 1);

        console.warn(
          `Request to ${url} failed with ${
            (error as AxiosError).response?.status
          }. Retrying in ${delay}ms (attempt ${attempt}/${MAX_RETRIES}).`,
        );

        await sleep(delay);
      }
    }
  }

  private isRetryable(error: unknown): boolean {
    if (!axios.isAxiosError(error)) {
      return false;
    }

    const status = error.response?.status;

    return status === 429 || status === 408 || (status ?? 0) >= 500;
  }

  private parseRetryAfter(error: AxiosError): number | null {
    const header = error.response?.headers?.['retry-after'];

    if (!header) {
      return null;
    }

    const seconds = Number(header);

    return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : null;
  }
}
