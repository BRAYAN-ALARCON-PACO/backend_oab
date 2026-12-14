import { EntityManager } from 'typeorm';
import { SeedContext } from './seed-context';

export interface Seeder {
  readonly name: string;
  run(manager: EntityManager, ctx: SeedContext): Promise<void>;
}
