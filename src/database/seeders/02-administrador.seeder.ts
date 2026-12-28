import { CargoAdministrador } from '../../common/enums/cargo-administrador.enum';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  cargo: CargoAdministrador;
  descripcion: string;
  nivelCtxKey: '__nivelIdSecundaria' | '__nivelIdPrimaria';
}> = [
  {
    key: 'admin.director',
    cargo: CargoAdministrador.DIRECCION,
    descripcion: 'Datos de prueba — dirección secundaria',
    nivelCtxKey: '__nivelIdSecundaria',
  },
  {
    key: 'admin.secretaria',
    cargo: CargoAdministrador.SECRETARIA,
    descripcion: 'Datos de prueba — secretaría secundaria',
    nivelCtxKey: '__nivelIdSecundaria',
  },
  {
    key: 'admin.director.primaria',
    cargo: CargoAdministrador.DIRECCION,
    descripcion: 'Datos de prueba — dirección primaria',
    nivelCtxKey: '__nivelIdPrimaria',
  },
  {
    key: 'admin.secretaria.primaria',
    cargo: CargoAdministrador.SECRETARIA,
    descripcion: 'Datos de prueba — secretaría primaria',
    nivelCtxKey: '__nivelIdPrimaria',
  },
];

export const administradorSeeder: Seeder = {
  name: '02-administrador.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const idUsuario = ctx.usuarioId(perfil.key);
      const idNivel = ctx.grados.get(perfil.nivelCtxKey);
      if (idNivel == null) {
        throw new Error(
          `Falta id de nivel (${perfil.nivelCtxKey}); ejecuta el seeder de nivel antes que administrador`,
        );
      }
      await findOrCreate(
        manager,
        Administrador,
        { idUsuarioAdministrador: idUsuario },
        {
          idUsuarioAdministrador: idUsuario,
          cargo: perfil.cargo,
          descripcion: perfil.descripcion,
          idNivel,
        },
      );
    }
  },
};
