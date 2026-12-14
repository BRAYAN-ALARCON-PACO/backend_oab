export interface ParaleloRef {
  idGrado: number;
  idParalelo: number;
}

export class SeedContext {
  readonly roles = new Map<string, number>();
  readonly usuarios = new Map<string, number>();
  readonly grados = new Map<string, number>();
  readonly paralelos = new Map<string, ParaleloRef>();
  readonly materias = new Map<string, number>();
  readonly dias = new Map<string, number>();
  readonly trimestres = new Map<number, number>();
  readonly categorias = new Map<string, number>();
  readonly inscripciones = new Map<string, number>();
  readonly actividades = new Map<string, number>();
  readonly tests = new Map<string, number>();
  readonly dimensiones = new Map<string, number>();
  readonly preguntas = new Map<string, number>();
  readonly carreras = new Map<string, number>();
  readonly permisos = new Map<string, number>();

  paraleloRef(key: string): ParaleloRef {
    const ref = this.paralelos.get(key);
    if (!ref) {
      throw new Error(`Paralelo no registrado en contexto: ${key}`);
    }
    return ref;
  }

  usuarioId(username: string): number {
    const id = this.usuarios.get(username);
    if (id === undefined) {
      throw new Error(`Usuario no registrado en contexto: ${username}`);
    }
    return id;
  }
}
