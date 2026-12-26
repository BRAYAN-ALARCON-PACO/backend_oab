import { Psicologo } from '../../usuario/psicologo/entities/psicologo.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{ key: string; especialidad: string }> = [
  {
    key: 'psicologo.orientador',
    especialidad: 'Orientación vocacional',
  },
];

export const psicologoSeeder: Seeder = {
  name: '02b-psicologo.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const idUsuario = ctx.usuarioId(perfil.key);
      await findOrCreate(
        manager,
        Psicologo,
        { idUsuarioPsicologo: idUsuario },
        {
          idUsuarioPsicologo: idUsuario,
          especialidad: perfil.especialidad,
        },
      );
    }
  },
};
