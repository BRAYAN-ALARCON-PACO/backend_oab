import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { paraleloPublico } from '../../../estructura/paralelo/dto/paralelo-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { perfilDocente } from '../../../usuario/usuario-publico';
import { Comunicado } from '../entities/comunicado.entity';

export const RELACIONES_COMUNICADO = {
  docente: { usuario: { rol: true } },
  materia: true,
  paralelo: { grado: { nivel: true } },
} as const;

export function comunicadoPublico(comunicado: Comunicado) {
  return {
    idComunicado: comunicado.idComunicado,
    titulo: comunicado.titulo,
    fechaEvento: comunicado.fechaEvento,
    horaEvento: comunicado.horaEvento,
    descripcion: comunicado.descripcion,
    idUsuarioDocente: comunicado.idUsuarioDocente,
    idMateria: comunicado.idMateria,
    idGrado: comunicado.idGrado,
    idParalelo: comunicado.idParalelo,
    ...(comunicado.docente?.usuario
      ? { docente: perfilDocente(comunicado.docente as Docente) }
      : {}),
    ...(comunicado.materia
      ? { materia: materiaPublico(comunicado.materia as Materia) }
      : {}),
    ...(comunicado.paralelo
      ? { paralelo: paraleloPublico(comunicado.paralelo as Paralelo) }
      : {}),
  };
}