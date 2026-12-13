import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import {
  perfilAdministrador,
  perfilEstudiante,
} from '../../../usuario/usuario-publico';
import { InformeVocacional } from '../entities/informe_vocacional.entity';

export const RELACIONES_INFORME_VOCACIONAL = {
  estudiante: { usuario: { rol: true } },
  administrador: { usuario: { rol: true } },
} as const;

export function informeVocacionalPublico(informe: InformeVocacional) {
  return {
    idInforme: informe.idInforme,
    fecha: informe.fecha,
    estado: informe.estado,
    resultados: informe.resultados,
    contenido: informe.contenido,
    urlPdf: informe.urlPdf,
    idUsuarioEstudiante: informe.idUsuarioEstudiante,
    idUsuarioAdministrador: informe.idUsuarioAdministrador,
    ...(informe.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(informe.estudiante as Estudiante),
        }
      : {}),
    ...(informe.administrador?.usuario
      ? {
          administrador: perfilAdministrador(
            informe.administrador as Administrador,
          ),
        }
      : {}),
  };
}