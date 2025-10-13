import { NotFoundException } from '@nestjs/common';
import { DeepPartial, FindOptionsWhere, ObjectLiteral } from 'typeorm';

import { AbstractRepository } from '../repositories/abstract.repository';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { UpdateResult } from 'typeorm/browser';

export abstract class AbstractService<
  T extends ObjectLiteral,
  R extends AbstractRepository<T>,
> {
  protected constructor(protected readonly repository: R) {}

  // --- CREATE ---
  public async create(data: DeepPartial<T>): Promise<T> {
    return this.repository.create(data);
  }

  // --- GET ---
  public async getAll(
    where: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T[]> {
    return this.repository.findAll(where, relations);
  }

  public async getOne(
    where: FindOptionsWhere<T>,
    relations?: string[],
  ): Promise<T> {
    const entity = await this.repository.findOne(where, relations);
    if (!entity) {
      throw new NotFoundException(`${this.getEntityName()} not found`);
    }
    return entity;
  }

  public async getById(id: T['id'], relations?: string[]): Promise<T> {
    const entity = await this.repository.findOneById(id, relations);
    if (!entity) {
      throw new NotFoundException(
        `${this.getEntityName()} with id ${id} not found`,
      );
    }
    return entity;
  }

  // --- UPDATE ---
  public async update(
    id: T['id'],
    data: QueryDeepPartialEntity<T>,
  ): Promise<UpdateResult> {
    const entity = await this.repository.findOneById(id);

    if (!entity) {
      throw new NotFoundException(
        `${this.getEntityName()} with id ${id} not found`,
      );
    }

    return this.repository.update(id, data);
  }

  // --- DELETE ---
  public async delete(where: FindOptionsWhere<T>): Promise<void> {
    await this.repository.delete(where);
  }

  public async deleteById(id: T['id']): Promise<void> {
    await this.repository.delete(id);
  }

  // --- UTILS ---
  protected getEntityName(): string {
    return this.constructor.name.replace('Service', '');
  }
}
