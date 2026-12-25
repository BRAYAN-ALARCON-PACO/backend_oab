import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EstudianteService } from '../usuario/estudiante/estudiante.service';

export type TipoImportacion = 'estudiantes' | 'docentes' | 'tutores';

type FilaResultado = { fila: number; ok: boolean; errores: string[] };

@Injectable()
export class ImportacionService {
  private readonly lotes = new Map<
    string,
    { tipo: TipoImportacion; filas: Record<string, string>[] }
  >();

  constructor(private readonly estudianteService: EstudianteService) {}

  async procesar(
    tipo: TipoImportacion,
    contenido: string,
    dryRun: boolean,
  ) {
    const filas = this.parseCsv(contenido);
    const resultados: FilaResultado[] = [];
    for (let i = 0; i < filas.length; i += 1) {
      const fila = filas[i];
      const errores = this.validarFila(tipo, fila);
      resultados.push({ fila: i + 2, ok: errores.length === 0, errores });
    }
    const importacionId = randomUUID();
    this.lotes.set(importacionId, { tipo, filas });
  if (dryRun) {
      return {
        dryRun: true,
        importacionId,
        total: filas.length,
        errores: resultados.filter((r) => !r.ok),
        validos: resultados.filter((r) => r.ok).length,
      };
    }
    return this.confirmar(importacionId);
  }

  async confirmar(importacionId: string) {
    const lote = this.lotes.get(importacionId);
    if (!lote) {
      throw new BadRequestException('Importación no encontrada o expirada');
    }
    let creados = 0;
    for (const fila of lote.filas) {
      if (lote.tipo === 'estudiantes') {
        await this.estudianteService.crear({
          nombre: fila.nombre,
          paterno: fila.paterno,
          materno: fila.materno || null,
          username: fila.username,
          ci: fila.ci,
          fecNaci: fila.fec_naci || fila.fecNaci,
          direccion: fila.direccion || 'Sin dirección',
          rude: fila.rude,
        });
        creados += 1;
      }
    }
    this.lotes.delete(importacionId);
    return { importacionId, creados };
  }

  private parseCsv(texto: string): Record<string, string>[] {
    const lineas = texto
      .trim()
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lineas.length < 2) {
      return [];
    }
    const headers = lineas[0].split(',').map((h) => h.trim().toLowerCase());
    return lineas.slice(1).map((linea) => {
      const cols = linea.split(',').map((c) => c.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? '';
      });
      return obj;
    });
  }

  private validarFila(tipo: TipoImportacion, fila: Record<string, string>) {
    const errores: string[] = [];
    if (tipo === 'estudiantes') {
      for (const col of ['nombre', 'paterno', 'ci', 'rude', 'username']) {
        if (!fila[col]?.trim()) {
          errores.push(`Falta columna ${col}`);
        }
      }
    }
    return errores;
  }
}