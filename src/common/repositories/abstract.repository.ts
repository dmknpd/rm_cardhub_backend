import {
  Repository,
  DeepPartial,
  FindOptionsWhere,
  ObjectLiteral,
  EntityManager,
  FindOptionsOrder,
} from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';

export abstract class AbstractRepository<T extends ObjectLiteral> {
  constructor(protected readonly repository: Repository<T>) {}

  // --- CREATE ---
  public async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  public async save(entity: T): Promise<T> {
    return this.repository.save(entity);
  }

  // --- FIND ---
  public async findAll(
    where?: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T[]> {
    return this.repository.find({
      where,
      relations,
    });
  }

  public async findAllAndCount(
    skip: number,
    take: number,
    relations?: string[],
    order?: FindOptionsOrder<T>,
  ): Promise<[T[], number]> {
    return this.repository.findAndCount({
      skip,
      take,
      relations,
      order,
    });
  }

  public async findAllAndCountWithFilterAndOrder(
    skip: number,
    take: number,
    where?: FindOptionsWhere<T> | FindOptionsWhere<T>[],
    order?: FindOptionsOrder<T>,
    relations?: string[],
  ): Promise<[T[], number]> {
    return this.repository.findAndCount({
      where,
      relations,
      skip,
      take,
      order,
    });
  }

  public async findOne(
    where: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T | null> {
    return this.repository.findOne({ where, relations });
  }

  public async findOneById(
    id: T['id'],
    relations?: string[],
  ): Promise<T | null> {
    return this.repository.findOne({ where: { id }, relations });
  }

  public async isExists(where: FindOptionsWhere<T>): Promise<boolean> {
    return await this.repository.existsBy(where);
  }

  // --- UPDATE ---
  public async update(
    id: T['id'],
    data: QueryDeepPartialEntity<T>,
  ): Promise<T | null> {
    await this.repository.update(id, data);

    return this.findOneById(id);
  }

  // --- DELETE ---
  public async delete(where: FindOptionsWhere<T>): Promise<void> {
    await this.repository.delete(where);
  }

  public async deleteById(id: T['id']): Promise<void> {
    await this.repository.delete(id);
  }

  public get manager(): EntityManager {
    return this.repository.manager;
  }

  public async saveWithManager(manager: EntityManager, auction: T): Promise<T> {
    return manager.save(auction);
  }

  // --- Count ---
  public async count(options?: {
    where?: FindOptionsWhere<T>;
  }): Promise<number> {
    return this.repository.count(options);
  }

  // --- Utils ---
  public parseFilters(
    filters: string,
  ): Record<string, string | number | Array<string | number>> {
    try {
      return JSON.parse(filters) as Record<
        string,
        string | number | Array<string | number>
      >;
    } catch {
      return {};
    }
  }
}
