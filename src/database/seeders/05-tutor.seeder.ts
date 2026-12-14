import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const PERFILES: Array<{
  key: string;
  telefono: string;
  direccion: string;
  contactoAdicional: string | null;
}> = [
  {
    key: 'tut.1',
    telefono: '+59170010001',
    direccion: 'Av. Simón Ruiz 120, Cochabamba',
    contactoAdicional: '+59170010002',
  },
  {
    key: 'tut.2',
    telefono: '+59170010003',
    direccion: 'Calle Lanza 45, Cochabamba',
    contactoAdicional: null,
  },
  {
    key: 'tut.3',
    telefono: '+59170010004',
    direccion: 'Zona Cala Cala Mz. 8, Cochabamba',
    contactoAdicional: '+59170010005',
  },
  {
    key: 'tut.4',
    telefono: '+59170010006',
    direccion: 'Av. Humboldt 300, Cochabamba',
    contactoAdicional: null,
  },
  {
    key: 'tut.5',
    telefono: '+59170010007',
    direccion: 'Av. América 512, Cochabamba',
    contactoAdicional: null,
  },
  {
    key: 'tut.6',
    telefono: '+59170010008',
    direccion: 'Calle Antezana 22, Cochabamba',
    contactoAdicional: '+59170010009',
  },
];

export const tutorSeeder: Seeder = {
  name: '05-tutor.seeder.ts',
  async run(manager, ctx) {
    for (const perfil of PERFILES) {
      const id = ctx.usuarioId(perfil.key);
      await findOrCreate(
        manager,
        Tutor,
        { idUsuarioTutor: id },
        {
          idUsuarioTutor: id,
          telefono: perfil.telefono,
          direccion: perfil.direccion,
          contactoAdicional: perfil.contactoAdicional,
        },
      );
    }
  },
};
