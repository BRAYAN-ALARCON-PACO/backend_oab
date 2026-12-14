import { Docente } from '../../usuario/docente/entities/docente.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  titulo: string;
  especialidad: string;
}> = [
  {
    key: 'doc.matematica',
    titulo: 'Lic. en Educación',
    especialidad: 'Matemática',
  },
  {
    key: 'doc.lenguaje',
    titulo: 'Lic. en Educación',
    especialidad: 'Lenguaje y Literatura',
  },
  {
    key: 'doc.ciencias',
    titulo: 'Lic. en Ciencias',
    especialidad: 'Ciencias Naturales',
  },
  {
    key: 'doc.orientacion',
    titulo: 'Lic. en Psicopedagogía',
    especialidad: 'Orientación vocacional',
  },
];

export const docenteSeeder: Seeder = {
  name: '03-docente.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const id = ctx.usuarioId(perfil.key);
      await findOrCreate(
        manager,
        Docente,
        { idUsuarioDocente: id },
        {
          idUsuarioDocente: id,
          titulo: perfil.titulo,
          especialidad: perfil.especialidad,
        },
      );
    }
  },
};
