import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { paraleloPublico } from '../../../estructura/paralelo/dto/paralelo-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { perfilDocente } from '../../../usuario/usuario-publico';
import { Asesora } from '../entities/asesora.entity';

export const RELACIONES_ASESORA = {
  docente: { usuario: { rol: true } },
  paralelo: { grado: { nivel: true } },
} as const;

export function asesoraPublico(registro: Asesora) {
  return {
    idUsuarioDocente: registro.idUsuarioDocente,
    idGrado: registro.idGrado,
    idParalelo: registro.idParalelo,
    fecha: registro.fecha,
    ...(registro.docente?.usuario
      ? { docente: perfilDocente(registro.docente as Docente) }
      : {}),
    ...(registro.paralelo
      ? { paralelo: paraleloPublico(registro.paralelo as Paralelo) }
      : {}),
  };
}