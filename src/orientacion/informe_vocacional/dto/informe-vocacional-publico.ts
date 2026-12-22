import {
  perfilAdministrador,
  perfilEstudiante,
} from '../../../usuario/usuario-publico';
import { InformeVocacional } from '../entities/informe_vocacional.entity';
import { EstadoInformeVocacional } from '../enums/estado-informe-vocacional.enum';

export const RELACIONES_INFORME_VOCACIONAL = {
  estudiante: { usuario: { rol: true } },
  administrador: { usuario: { rol: true } },
} as const;

export function informeVocacionalPublico(informe: InformeVocacional) {
  return informeVocacionalPublicoBase(informe, true);
}

export function informeVocacionalPublicoEstudiante(informe: InformeVocacional) {
  const publicable = informe.estado === EstadoInformeVocacional.APROBADO;
  return informeVocacionalPublicoBase(informe, publicable);
}

function informeVocacionalPublicoBase(
  informe: InformeVocacional,
  incluirContenido: boolean,
) {
  return {
    idInforme: informe.idInforme,
    fecha: informe.fecha,
    estado: informe.estado,
    resultados: incluirContenido ? informe.resultados : null,
    contenido: incluirContenido ? informe.contenido : null,
    urlPdf: incluirContenido ? informe.urlPdf : null,
    idUsuarioEstudiante: informe.idUsuarioEstudiante,
    idUsuarioAdministrador: informe.idUsuarioAdministrador,
    ...(informe.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(informe.estudiante),
        }
      : {}),
    ...(informe.administrador?.usuario
      ? {
          administrador: perfilAdministrador(informe.administrador),
        }
      : {}),
  };
}
