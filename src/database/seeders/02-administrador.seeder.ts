import { CargoAdministrador } from '../../common/enums/cargo-administrador.enum';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  cargo: CargoAdministrador;
  descripcion: string;
}> = [
  {
    key: 'admin.director',
    cargo: CargoAdministrador.DIRECCION,
    descripcion: 'Datos de prueba — dirección de la unidad educativa',
  },
  {
    key: 'admin.secretaria',
    cargo: CargoAdministrador.SECRETARIA,
    descripcion: 'Datos de prueba — registro y documentación',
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
