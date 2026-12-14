import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  fecNaci: string;
  direccion: string;
  rude: string;
}> = [
  {
    key: 'est.e1',
    fecNaci: '2009-03-12',
    direccion: 'Av. Simón Ruiz 120, Cochabamba',
    rude: 'RUDE-6A-00001',
  },
  {
    key: 'est.e2',
    fecNaci: '2009-07-25',
    direccion: 'Calle Lanza 45, Cochabamba',
    rude: 'RUDE-6A-00002',
  },
  {
    key: 'est.e3',
    fecNaci: '2009-11-08',
    direccion: 'Zona Cala Cala Mz. 8, Cochabamba',
    rude: 'RUDE-6A-00003',
  },
  {
    key: 'est.e4',
    fecNaci: '2009-01-30',
    direccion: 'Av. Humboldt 300, Cochabamba',
    rude: 'RUDE-6A-00004',
  },
  {
    key: 'est.e5',
    fecNaci: '2009-05-19',
    direccion: 'Calle Sucre 78, Cochabamba',
    rude: 'RUDE-6A-00005',
  },
  {
    key: 'est.e6',
    fecNaci: '2010-04-02',
    direccion: 'Av. América 512, Cochabamba',
    rude: 'RUDE-5A-00006',
  },
  {
    key: 'est.e7',
    fecNaci: '2010-08-14',
    direccion: 'Calle Antezana 22, Cochabamba',
    rude: 'RUDE-5A-00007',
  },
  {
    key: 'est.e8',
    fecNaci: '2010-12-01',
    direccion: 'Zona Villa Busch 15, Cochabamba',
    rude: 'RUDE-5A-00008',
  },
  {
    key: 'est.e9',
    fecNaci: '2010-06-18',
    direccion: 'Calle España 90, Cochabamba',
    rude: 'RUDE-6A-00009',
  },
];

export const estudianteSeeder: Seeder = {
  name: '04-estudiante.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const id = ctx.usuarioId(perfil.key);
      await findOrCreate(
        manager,
        Estudiante,
        { idUsuarioEstudiante: id },
        {
          idUsuarioEstudiante: id,
          fecNaci: perfil.fecNaci,
          direccion: perfil.direccion,
          rude: perfil.rude,
        },
      );
    }
  },
};
