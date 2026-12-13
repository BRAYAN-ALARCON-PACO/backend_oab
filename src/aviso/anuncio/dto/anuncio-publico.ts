import { Nivel } from '../../../estructura/nivel/entities/nivel.entity';
import { nivelResumen } from '../../../estructura/nivel/dto/nivel-publico';
import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { perfilAdministrador } from '../../../usuario/usuario-publico';
import { Anuncio } from '../entities/anuncio.entity';

export const RELACIONES_ANUNCIO = {
  administrador: { usuario: { rol: true } },
  nivel: true,
} as const;

export function anuncioPublico(anuncio: Anuncio) {
  return {
    idAnuncio: anuncio.idAnuncio,
    fecha: anuncio.fecha,
    titulo: anuncio.titulo,
    hora: anuncio.hora,
    descripcion: anuncio.descripcion,
    urlImagen: anuncio.urlImagen,
    idUsuarioAdministrador: anuncio.idUsuarioAdministrador,
    idNivel: anuncio.idNivel,
    ...(anuncio.administrador?.usuario
      ? {
          administrador: perfilAdministrador(
            anuncio.administrador as Administrador,
          ),
        }
      : {}),
    ...(anuncio.nivel ? { nivel: nivelResumen(anuncio.nivel as Nivel) } : {}),
  };
}