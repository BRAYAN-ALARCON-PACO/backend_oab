import { CargoAdministrador } from '../enums/cargo-administrador.enum';
import { NombreRol } from '../enums/nombre-rol.enum';

export interface UsuarioAutenticado {
  idUsuario: number;
  username: string;
  nombre: string;
  paterno: string;
  materno: string | null;
  ci: string;
  cambioPswd: boolean;
  rol: NombreRol;
  cargoAdministrador?: CargoAdministrador;
}
