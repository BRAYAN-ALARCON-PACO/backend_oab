import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { paraleloPublico } from '../../../estructura/paralelo/dto/paralelo-publico';
import { perfilDocente } from '../../../usuario/usuario-publico';
import { diaPublico } from '../../dia/dto/dia-publico';
import { Dicta } from '../entities/dicta.entity';

export const RELACIONES_DICTA = {
  paralelo: { grado: { nivel: true } },
  docente: { usuario: { rol: true } },
  materia: true,
  dia: true,
} as const;

export function dictaPublico(registro: Dicta) {
  return {
    idGrado: registro.idGrado,
    idParalelo: registro.idParalelo,
    idUsuarioDocente: registro.idUsuarioDocente,
    idMateria: registro.idMateria,
    idDia: registro.idDia,
    fecha: registro.fecha,
    horaIni: registro.horaIni,
    horaFin: registro.horaFin,
    ...(registro.paralelo
      ? { paralelo: paraleloPublico(registro.paralelo) }
      : {}),
    ...(registro.docente?.usuario
      ? { docente: perfilDocente(registro.docente) }
      : {}),
    ...(registro.materia ? { materia: materiaPublico(registro.materia) } : {}),
    ...(registro.dia ? { dia: diaPublico(registro.dia) } : {}),
  };
}
