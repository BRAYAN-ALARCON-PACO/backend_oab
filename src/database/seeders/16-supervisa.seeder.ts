import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { findOrCreate } from './find-or-create';
import { Seeder } from './seeder.interface';

const VINCULOS: Array<{
  est: string;
  tut: string;
  parentesco: string;
  esPrincipal: boolean;
}> = [
  { est: 'est.e1', tut: 'tut.1', parentesco: 'Padre', esPrincipal: true },
  { est: 'est.e2', tut: 'tut.1', parentesco: 'Padre', esPrincipal: true },
  { est: 'est.e2', tut: 'tut.3', parentesco: 'Tío', esPrincipal: false },
  { est: 'est.e3', tut: 'tut.3', parentesco: 'Padre', esPrincipal: true },
  { est: 'est.e4', tut: 'tut.4', parentesco: 'Madre', esPrincipal: true },
  { est: 'est.e5', tut: 'tut.4', parentesco: 'Madre', esPrincipal: false },
  { est: 'est.e5', tut: 'tut.2', parentesco: 'Tía', esPrincipal: true },
  { est: 'est.e6', tut: 'tut.5', parentesco: 'Padre', esPrincipal: true },
  { est: 'est.e7', tut: 'tut.6', parentesco: 'Madre', esPrincipal: true },
  { est: 'est.e8', tut: 'tut.6', parentesco: 'Madre', esPrincipal: true },
];

export const supervisaSeeder: Seeder = {
  name: '16-supervisa.seeder.ts',
  async run(manager, ctx) {
    for (const v of VINCULOS) {
      const idEst = ctx.usuarioId(v.est);
      const idTut = ctx.usuarioId(v.tut);
      await findOrCreate(
        manager,
        Supervisa,
        { idUsuarioEstudiante: idEst, idUsuarioTutor: idTut },
        {
          idUsuarioEstudiante: idEst,
          idUsuarioTutor: idTut,
          parentesco: v.parentesco,
          esPrincipal: v.esPrincipal,
        },
      );
    }
  },
};
