import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { perfilEstudiante } from '../../../usuario/usuario-publico';
import { Pregunta } from '../../pregunta/entities/pregunta.entity';
import { preguntaPublico } from '../../pregunta/dto/pregunta-publico';
import { Respuesta } from '../entities/respuesta.entity';

export const RELACIONES_RESPUESTA = {
  pregunta: { dimension: { test: true } },
  estudiante: { usuario: { rol: true } },
} as const;

export function respuestaPublico(respuesta: Respuesta) {
  return {
    idRespuesta: respuesta.idRespuesta,
    valor: respuesta.valor,
    fecha: respuesta.fecha,
    texto: respuesta.texto,
    idPregunta: respuesta.idPregunta,
    idUsuarioEstudiante: respuesta.idUsuarioEstudiante,
    ...(respuesta.pregunta
      ? { pregunta: preguntaPublico(respuesta.pregunta as Pregunta) }
      : {}),
    ...(respuesta.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(respuesta.estudiante as Estudiante),
        }
      : {}),
  };
}