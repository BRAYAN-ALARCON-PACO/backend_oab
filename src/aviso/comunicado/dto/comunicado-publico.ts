import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { paraleloPublico } from '../../../estructura/paralelo/dto/paralelo-publico';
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
      ? { docente: perfilDocente(comunicado.docente) }
      : {}),
    ...(comunicado.materia
      ? { materia: materiaPublico(comunicado.materia) }
      : {}),
    ...(comunicado.paralelo
      ? { paralelo: paraleloPublico(comunicado.paralelo) }
      : {}),
  };
}
