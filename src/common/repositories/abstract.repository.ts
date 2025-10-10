import {
  Repository,
  DeepPartial,
  FindOptionsWhere,
  ObjectLiteral,
} from 'typeorm';
import { DeleteResult } from 'typeorm/browser';
import { UpdateResult } from 'typeorm/browser';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';

export abstract class AbstractRepository<T extends ObjectLiteral> {
  constructor(protected readonly repository: Repository<T>) {}

  // --- CREATE ---
  public async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  // --- FIND ---
  public async findAll(relations?: string[]): Promise<T[]> {
    return this.repository.find({
      relations,
    });
  }

  public async findAllWithWhere(
    where: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T[]> {
    return this.repository.find({ where, relations });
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
    return this.repository.findOne({ where: id, relations });
  }

  // --- UPDATE ---
  public async update(
    id: T['id'],
    data: QueryDeepPartialEntity<T>,
  ): Promise<UpdateResult> {
    return this.repository.update(id, data);
  }

  // --- DELETE ---
  public async delete(where: FindOptionsWhere<T>): Promise<DeleteResult> {
    return await this.repository.delete(where);
  }

  public async deleteById(id: T['id']): Promise<DeleteResult> {
    return await this.repository.delete(id);
  }
}
