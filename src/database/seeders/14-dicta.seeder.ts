import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

type Slot = {
  paraleloKey: '6A' | '5A';
  materiaKey: string;
  docenteKey: string;
  diaNombre: string;
  horaIni: string;
  horaFin: string;
};

const SLOTS: Slot[] = [
  {
    paraleloKey: '6A',
    materiaKey: 'matematica',
    docenteKey: 'doc.matematica',
    diaNombre: 'Lunes',
    horaIni: '07:30:00',
    horaFin: '08:45:00',
  },
  {
    paraleloKey: '6A',
    materiaKey: 'lenguaje',
    docenteKey: 'doc.lenguaje',
    diaNombre: 'Martes',
    horaIni: '07:30:00',
    horaFin: '08:45:00',
  },
  {
    paraleloKey: '6A',
    materiaKey: 'ciencias-nat',
    docenteKey: 'doc.ciencias',
    diaNombre: 'Miércoles',
    horaIni: '07:30:00',
    horaFin: '08:45:00',
  },
  {
    paraleloKey: '6A',
    materiaKey: 'ciencias-soc',
    docenteKey: 'doc.ciencias',
    diaNombre: 'Jueves',
    horaIni: '07:30:00',
    horaFin: '08:45:00',
  },
  {
    paraleloKey: '6A',
    materiaKey: 'ed-fisica',
    docenteKey: 'doc.orientacion',
    diaNombre: 'Viernes',
    horaIni: '07:30:00',
    horaFin: '08:45:00',
  },
  {
    paraleloKey: '6A',
    materiaKey: 'orientacion',
    docenteKey: 'doc.orientacion',
    diaNombre: 'Viernes',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'lenguaje',
    docenteKey: 'doc.lenguaje',
    diaNombre: 'Lunes',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'matematica',
    docenteKey: 'doc.matematica',
    diaNombre: 'Martes',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'ciencias-soc',
    docenteKey: 'doc.ciencias',
    diaNombre: 'Miércoles',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'ciencias-nat',
    docenteKey: 'doc.ciencias',
    diaNombre: 'Jueves',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'orientacion',
    docenteKey: 'doc.orientacion',
    diaNombre: 'Viernes',
    horaIni: '09:00:00',
    horaFin: '10:15:00',
  },
  {
    paraleloKey: '5A',
    materiaKey: 'ed-fisica',
    docenteKey: 'doc.orientacion',
    diaNombre: 'Viernes',
    horaIni: '10:20:00',
    horaFin: '11:35:00',
  },
];

export const dictaSeeder: Seeder = {
  name: '14-dicta.seeder.ts',
  async run(manager, ctx) {
    for (const slot of SLOTS) {
      const ref = ctx.paraleloRef(slot.paraleloKey);
      const idMateria = ctx.materias.get(slot.materiaKey);
      const idDia = ctx.dias.get(slot.diaNombre);
      if (!idMateria || !idDia) {
        throw new Error('Materia o día no encontrado para dicta');
      }
      const idDocente = ctx.usuarioId(slot.docenteKey);

      await findOrCreate(
        manager,
        Dicta,
        {
          idGrado: ref.idGrado,
          idParalelo: ref.idParalelo,
          idUsuarioDocente: idDocente,
          idMateria,
          idDia,
          fecha: FECHAS.dictaBase,
          horaIni: slot.horaIni,
          horaFin: slot.horaFin,
        },
        {
          idGrado: ref.idGrado,
          idParalelo: ref.idParalelo,
          idUsuarioDocente: idDocente,
          idMateria,
          idDia,
          fecha: FECHAS.dictaBase,
          horaIni: slot.horaIni,
          horaFin: slot.horaFin,
        },
      );
    }
  },
};
