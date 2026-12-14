import { Rol } from '../../rol/entities/rol.entity';
import { findOrCreate } from './find-or-create';
import { ROLES_INICIALES } from './seed-fixtures';
import { Seeder } from './seeder.interface';

export const rolSeeder: Seeder = {
  name: '00-rol.seeder.ts',
  async run(manager, ctx) {
    for (const rol of ROLES_INICIALES) {
      const guardado = await findOrCreate(
        manager,
        Rol,
        { nombre: rol.nombre },
        { ...rol, activo: true },
      );
      ctx.roles.set(rol.nombre, guardado.idRol);
    }
  },
};
