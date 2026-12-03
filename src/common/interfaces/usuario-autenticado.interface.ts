export interface UsuarioAutenticado {
  idUsuario: number;
  username: string;
  nombre: string;
  paterno: string;
  materno: string | null;
  ci: string;
  cambioPswd: boolean;
  rol: string;
}
