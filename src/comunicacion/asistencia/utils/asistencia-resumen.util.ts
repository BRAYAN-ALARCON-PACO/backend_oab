import { EstadoAsistencia } from '../enums/estado-asistencia.enum';

export type ResumenAsistencia = {
  presentes: number;
  atrasos: number;
  faltas: number;
  permisos: number;
  total: number;
  porcentajeAsistencia: number;
};

type RegistroEstado = { estado: EstadoAsistencia };

export function resumenAsistenciaVacio(): ResumenAsistencia {
  return {
    presentes: 0,
    atrasos: 0,
    faltas: 0,
    permisos: 0,
    total: 0,
    porcentajeAsistencia: 0,
  };
}

export function calcularResumenAsistencia(
  registros: RegistroEstado[],
): ResumenAsistencia {
  let presentes = 0;
  let atrasos = 0;
  let faltas = 0;
  let permisos = 0;
  for (const item of registros) {
    if (item.estado === EstadoAsistencia.PRESENTE) presentes += 1;
    else if (item.estado === EstadoAsistencia.ATRASO) atrasos += 1;
    else if (item.estado === EstadoAsistencia.FALTA) faltas += 1;
    else if (item.estado === EstadoAsistencia.PERMISO) permisos += 1;
  }
  const total = registros.length;
  const asistidos = presentes + atrasos;
  const porcentajeAsistencia =
    total > 0 ? Math.round((asistidos / total) * 10000) / 100 : 0;
  return {
    presentes,
    atrasos,
    faltas,
    permisos,
    total,
    porcentajeAsistencia,
  };
}
