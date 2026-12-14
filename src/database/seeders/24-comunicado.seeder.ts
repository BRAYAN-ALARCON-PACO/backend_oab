import { Comunicado } from '../../aviso/comunicado/entities/comunicado.entity';
import { findOrCreate } from './find-or-create';
import { FECHAS } from './fechas';
import { Seeder } from './seeder.interface';

export const comunicadoSeeder: Seeder = {
  name: '24-comunicado.seeder.ts',
  async run(manager, ctx) {
    const ref = ctx.paraleloRef('6A');
    const idMateria = ctx.materias.get('matematica');
    if (!idMateria) throw new Error('Materia matemática no encontrada');
    const idDocente = ctx.usuarioId('doc.matematica');

    await findOrCreate(
      manager,
      Comunicado,
      { titulo: 'Seed — taller de reforzamiento matemático 6A' },
      {
        titulo: 'Seed — taller de reforzamiento matemático 6A',
        fechaEvento: FECHAS.comunicado,
        horaEvento: '15:00:00',
        descripcion:
          'Taller opcional de reforzamiento — comunicado de prueba del seeder',
        idUsuarioDocente: idDocente,
        idMateria,
        idGrado: ref.idGrado,
        idParalelo: ref.idParalelo,
      },
    );
  },
};
