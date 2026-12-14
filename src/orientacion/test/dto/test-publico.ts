import { Test } from '../entities/test.entity';

export function testPublico(registro: Test) {
  return {
    idTest: registro.idTest,
    nombre: registro.nombre,
    tipo: registro.tipo,
    descripcion: registro.descripcion,
  };
}
