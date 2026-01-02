import { NotFoundException } from '@nestjs/common';
import {
  DeepPartial,
  FindOptionsOrder,
  FindOptionsWhere,
  ILike,
  In,
  ObjectLiteral,
} from 'typeorm';

import { AbstractRepository } from '../repositories/abstract.repository';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';

export abstract class AbstractService<
  T extends ObjectLiteral,
  R extends AbstractRepository<T>,
> {
  protected constructor(
    protected readonly repository: R,
    protected readonly entityName: string,
    protected readonly searchField?: keyof T,
  ) {}

  // --- CREATE ---
  public async create(data: DeepPartial<T>): Promise<T> {
    return this.repository.create(data);
  }

  public async save(entity: T): Promise<T> {
    return this.repository.save(entity);
  }

  // --- GET ---
  public async getAll(
    where?: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T[]> {
    return this.repository.findAll(where, relations);
  }

  public async getAllPaginated(
    skip: number,
    take: number,
    relations?: string[],
    order?: FindOptionsOrder<T>,
  ): Promise<[T[], number]> {
    return this.repository.findAllAndCount(skip, take, relations, order);
  }

  public async getAllPaginatedWithSearch(
    skip: number,
    take: number,
    search?: string,
    sort?: keyof T,
    order?: 'ASC' | 'DESC',
    filters?: string,
    relations?: string[],
  ): Promise<[T[], number]> {
    const baseWhere: FindOptionsWhere<T> | undefined =
      search && this.searchField
        ? ({ [this.searchField]: ILike(`%${search}%`) } as FindOptionsWhere<T>)
        : undefined;

    const additionalFilters = this.buildFilters(filters);

    let finalWhere: FindOptionsWhere<T> | undefined;

    if (baseWhere && additionalFilters) {
      finalWhere = { ...baseWhere, ...additionalFilters };
    } else if (baseWhere) {
      finalWhere = baseWhere;
    } else if (additionalFilters) {
      finalWhere = additionalFilters;
    }

    const finalSort = sort ?? 'created_at';
    const finalDirection = (order ?? 'DESC').toUpperCase();
    const finalOrder = {
      [finalSort]: finalDirection,
    } as FindOptionsOrder<T>;

    return this.repository.findAllAndCountWithFilterAndOrder(
      skip,
      take,
      finalWhere,
      finalOrder,
      relations,
    );
  }

  public async getOne(
    where: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T> {
    const entity = await this.repository.findOne(where, relations);

    if (!entity) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return entity;
  }

  public async getById(id: T['id'], relations?: string[]): Promise<T> {
    const entity = await this.repository.findOneById(id, relations);

    if (!entity) {
      throw new NotFoundException(`${this.entityName} with id ${id} not found`);
    }
    return entity;
  }

  public async getByIdWithDetails(
    id: T['id'],
    relations?: string[],
  ): Promise<T> {
    return this.getById(id, relations);
  }

  // --- EXISTS ---
  public async isExists(where: FindOptionsWhere<T>): Promise<boolean> {
    return this.repository.isExists(where);
  }

  // --- UPDATE ---
  public async update(
    id: T['id'],
    data: QueryDeepPartialEntity<T>,
  ): Promise<T> {
    await this.getById(id);

    const updated = await this.repository.update(id, data);

    if (!updated) {
      throw new Error(`Failed to update ${this.entityName} with id ${id}`);
    }

    return updated;
  }

  // --- DELETE ---
  public async delete(where: FindOptionsWhere<T>): Promise<void> {
    const exists = await this.isExists(where);

    if (!exists) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    await this.repository.delete(where);
  }

  public async deleteById(id: T['id']): Promise<void> {
    const exists = await this.isExists({ id });

    if (!exists) {
      throw new NotFoundException(`${this.entityName} with id ${id} not found`);
    }

    await this.repository.delete(id);
  }

  // --- Utils ---
  private buildFilters(filters?: string): FindOptionsWhere<T> | undefined {
    if (!filters) return undefined;

    try {
      const parsed = JSON.parse(filters) as Record<
        string,
        string | number | Array<string | number>
      >;
      const result: Record<string, any> = {};

      for (const key in parsed) {
        const value = parsed[key];
        result[key] = Array.isArray(value) ? In(value) : value;
      }

      return result as FindOptionsWhere<T>;
    } catch {
      return undefined;
    }
  }
}
