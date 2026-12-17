import { docenteNombreTutor } from '../../../asignacion/dicta/dto/dicta-tutor-publico';
import { Comunicado } from '../entities/comunicado.entity';

export type MateriaComunicadoTutor = {
  idMateria: number;
  nombre: string;
};

export type ComunicadoTutorItem = {
  idComunicado: number;
  titulo: string;
  descripcion: string;
  fechaEvento: string;
  horaEvento: string;
  materia: { idMateria: number; nombre: string };
  docente: { nombre: string; paterno: string; materno: string };
};

export type ComunicadoTutorPublico = {
  materias: MateriaComunicadoTutor[];
  items: ComunicadoTutorItem[];
};

export function comunicadoTutorItem(
  comunicado: Comunicado,
): ComunicadoTutorItem {
  return {
    idComunicado: comunicado.idComunicado,
    titulo: comunicado.titulo,
    descripcion: comunicado.descripcion,
    fechaEvento: comunicado.fechaEvento,
    horaEvento: comunicado.horaEvento,
    materia: {
      idMateria: comunicado.idMateria,
      nombre: comunicado.materia?.nombre ?? '',
    },
    docente: docenteNombreTutor(comunicado.docente),
  };
}
