import { Rol } from '../rol/entities/rol.entity';
import { Administrador } from './administrador/entities/administrador.entity';
import { Docente } from './docente/entities/docente.entity';
import { Estudiante } from './estudiante/entities/estudiante.entity';
import { Usuario } from './entities/usuario.entity';
import { Tutor } from './tutor/entities/tutor.entity';
import { Psicologo } from './psicologo/entities/psicologo.entity';

function rolPublico(rol?: Rol | null) {
  if (!rol) {
    return null;
  }
  return {
    idRol: rol.idRol,
    nombre: rol.nombre,
    activo: rol.activo,
    descripcion: rol.descripcion,
    fechaCreacion: rol.fechaCreacion,
  };
}

export function usuarioPublico(usuario: Usuario) {
  const publico: Record<string, unknown> = {
    idUsuario: usuario.idUsuario,
    nombre: usuario.nombre,
    paterno: usuario.paterno,
    materno: usuario.materno,
    username: usuario.username,
    ci: usuario.ci,
    cambioPswd: usuario.cambioPswd,
    estado: usuario.estado ?? true,
    rol: rolPublico(usuario.rol),
  };

  if (usuario.administrador) {
    publico.administrador = {
      idUsuarioAdministrador: usuario.administrador.idUsuarioAdministrador,
      cargo: usuario.administrador.cargo,
      descripcion: usuario.administrador.descripcion,
      idNivel: usuario.administrador.idNivel,
      nivel: usuario.administrador.nivel
        ? {
            idNivel: usuario.administrador.nivel.idNivel,
            nombre: usuario.administrador.nivel.nombre,
            turno: usuario.administrador.nivel.turno,
          }
        : null,
    };
  }
  if (usuario.docente) {
    publico.docente = {
      idUsuarioDocente: usuario.docente.idUsuarioDocente,
      titulo: usuario.docente.titulo,
      especialidad: usuario.docente.especialidad,
    };
  }
  if (usuario.estudiante) {
    publico.estudiante = {
      idUsuarioEstudiante: usuario.estudiante.idUsuarioEstudiante,
      fecNaci: usuario.estudiante.fecNaci,
      direccion: usuario.estudiante.direccion,
      rude: usuario.estudiante.rude,
    };
  }
  if (usuario.tutor) {
    publico.tutor = {
      idUsuarioTutor: usuario.tutor.idUsuarioTutor,
      telefono: usuario.tutor.telefono,
      direccion: usuario.tutor.direccion,
      contactoAdicional: usuario.tutor.contactoAdicional,
    };
  }
  if (usuario.psicologo) {
    publico.psicologo = {
      idUsuarioPsicologo: usuario.psicologo.idUsuarioPsicologo,
      especialidad: usuario.psicologo.especialidad,
    };
  }

  return publico;
}

export function usuarioResumen(usuario: Usuario) {
  return {
    idUsuario: usuario.idUsuario,
    nombre: usuario.nombre,
    paterno: usuario.paterno,
    materno: usuario.materno,
    rol: usuario.rol?.nombre ?? null,
  };
}

export function perfilAdministrador(admin: Administrador) {
  return {
    idUsuarioAdministrador: admin.idUsuarioAdministrador,
    cargo: admin.cargo,
    descripcion: admin.descripcion,
    idNivel: admin.idNivel,
    nivel: admin.nivel
      ? {
          idNivel: admin.nivel.idNivel,
          nombre: admin.nivel.nombre,
          turno: admin.nivel.turno,
        }
      : null,
    usuario: usuarioPublico(admin.usuario),
  };
}

export function perfilDocente(docente: Docente) {
  return {
    idUsuarioDocente: docente.idUsuarioDocente,
    titulo: docente.titulo,
    especialidad: docente.especialidad,
    usuario: usuarioPublico(docente.usuario),
  };
}

export function perfilEstudiante(estudiante: Estudiante) {
  return {
    idUsuarioEstudiante: estudiante.idUsuarioEstudiante,
    fecNaci: estudiante.fecNaci,
    direccion: estudiante.direccion,
    rude: estudiante.rude,
    usuario: usuarioPublico(estudiante.usuario),
  };
}

export function perfilTutor(tutor: Tutor) {
  return {
    idUsuarioTutor: tutor.idUsuarioTutor,
    telefono: tutor.telefono,
    direccion: tutor.direccion,
    contactoAdicional: tutor.contactoAdicional,
    usuario: usuarioPublico(tutor.usuario),
  };
}

export function perfilPsicologo(psicologo: Psicologo) {
  return {
    idUsuarioPsicologo: psicologo.idUsuarioPsicologo,
    especialidad: psicologo.especialidad,
    usuario: usuarioPublico(psicologo.usuario),
  };
}
