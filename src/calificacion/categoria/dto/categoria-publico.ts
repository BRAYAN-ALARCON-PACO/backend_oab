import { Categoria } from '../entities/categoria.entity';

export function categoriaPublico(categoria: Categoria) {
  return {
    idCategoria: categoria.idCategoria,
    nombre: categoria.nombre,
    puntajeMax: Number(categoria.puntajeMax),
    descripcion: categoria.descripcion,
    fecha: categoria.fecha,
  };
}
