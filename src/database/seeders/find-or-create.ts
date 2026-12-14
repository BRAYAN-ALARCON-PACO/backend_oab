import {
  DeepPartial,
  EntityManager,
  EntityTarget,
  FindOptionsWhere,
  ObjectLiteral,
} from 'typeorm';

export async function findOrCreate<Entity extends ObjectLiteral>(
  manager: EntityManager,
  entity: EntityTarget<Entity>,
  where: FindOptionsWhere<Entity>,
  create: DeepPartial<Entity>,
): Promise<Entity> {
  const repo = manager.getRepository(entity);
  const existing = await repo.findOne({ where });
  if (existing) {
    return existing;
  }
  return repo.save(repo.create(create));
}
