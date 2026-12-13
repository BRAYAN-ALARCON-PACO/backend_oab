import bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from '../../common/constants/auth.constants';
import { Rol } from '../../rol/entities/rol.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { findOrCreate } from './find-or-create';
import { SEED_PASSWORD_DEFAULT, USUARIOS } from './seed-fixtures';
import { Seeder } from './seeder.interface';

export const usuarioSeeder: Seeder = {
  name: '01-usuario.seeder.ts',
  async run(manager, ctx) {
    const plain =
      process.env.SEED_PASSWORD?.trim() || SEED_PASSWORD_DEFAULT;
    const passwordHash = await bcrypt.hash(plain, BCRYPT_ROUNDS);

    for (const def of USUARIOS) {
      const idRol = ctx.roles.get(def.rol);
      if (!idRol) {
        throw new Error(`Rol no encontrado para usuario ${def.username}`);
      }
      const guardado = await findOrCreate(
        manager,
        Usuario,
        { username: def.username },
        {
          nombre: def.nombre,
          paterno: def.paterno,
          materno: def.materno,
          username: def.username,
          password: passwordHash,
          ci: def.ci,
          cambioPswd: def.cambioPswd,
          rol: { idRol } as Rol,
        },
      );
      ctx.usuarios.set(def.key, guardado.idUsuario);
    }
  },
};