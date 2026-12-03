import { perfilAdministrador } from '../../../usuario/usuario-publico';
import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { Nivel } from '../entities/nivel.entity';

export const RELACIONES_NIVEL = {
  administrador: { usuario: { rol: true } },
} as const;

export function nivelResumen(nivel: Nivel) {
  return {
    idNivel: nivel.idNivel,
    nombre: nivel.nombre,
    turno: nivel.turno,
    autoridad: nivel.autoridad,
    idUsuarioAdministrador: nivel.idUsuarioAdministrador,
  };
}

export function nivelPublico(nivel: Nivel) {
  return {
    ...nivelResumen(nivel),
    ...(nivel.administrador?.usuario
      ? {
          administrador: perfilAdministrador(
            nivel.administrador as Administrador,
          ),
        }
      : {}),
  };
}