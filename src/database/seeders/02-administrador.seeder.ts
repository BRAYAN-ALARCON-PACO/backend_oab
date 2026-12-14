import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  cargo: string;
  descripcion: string;
}> = [
  {
    key: 'admin.director',
    cargo: 'Director(a) académico',
    descripcion: 'Datos de prueba — dirección de la unidad educativa',
  },
  {
    key: 'admin.secretaria',
    cargo: 'Secretaria académica',
    descripcion: 'Datos de prueba — registro y documentación',
  },
  {
    key: 'admin.psicologo',
    cargo: 'Psicólogo orientador',
    descripcion: 'Datos de prueba — orientación vocacional',
  },
];

export const administradorSeeder: Seeder = {
  name: '02-administrador.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const idUsuario = ctx.usuarioId(perfil.key);
      await findOrCreate(
        manager,
        Administrador,
        { idUsuarioAdministrador: idUsuario },
        {
          idUsuarioAdministrador: idUsuario,
          cargo: perfil.cargo,
          descripcion: perfil.descripcion,
        },
      );
    }
  },
};
