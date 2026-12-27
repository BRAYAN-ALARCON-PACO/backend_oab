import { NombreRol } from '../../common/enums/nombre-rol.enum';

export const SEED_PASSWORD_DEFAULT = 'Test123*';

export const ROLES_INICIALES: Array<{
  nombre: NombreRol;
  descripcion: string;
}> = [
  {
    nombre: NombreRol.ADMINISTRADOR,
    descripcion:
      'Gestiona usuarios, roles y la configuración del seguimiento académico',
  },
  {
    nombre: NombreRol.DOCENTE,
    descripcion:
      'Registra y consulta el seguimiento académico de los estudiantes',
  },
  {
    nombre: NombreRol.ESTUDIANTE,
    descripcion: 'Consulta su información y su seguimiento académico',
  },
  {
    nombre: NombreRol.TUTOR,
    descripcion: 'Consulta el seguimiento académico del estudiante a su cargo',
  },
  {
    nombre: NombreRol.PSICOLOGO,
    descripcion:
      'Administra el test vocacional y el catálogo de carreras, y revisa y aprueba los informes de orientación',
  },
];

export interface UsuarioSeedDef {
  key: string;
  username: string;
  ci: string;
  nombre: string;
  paterno: string;
  materno: string | null;
  rol: NombreRol;
  cambioPswd: boolean;
}

export const USUARIOS: UsuarioSeedDef[] = [
  {
    key: 'admin.director',
    username: 'admin.director',
    ci: '1000001',
    nombre: 'Laura',
    paterno: 'Mendoza',
    materno: 'Vargas',
    rol: NombreRol.ADMINISTRADOR,
    cambioPswd: true,
  },
  {
    key: 'admin.secretaria',
    username: 'admin.secretaria',
    ci: '1000002',
    nombre: 'Carla',
    paterno: 'Rojas',
    materno: 'Salazar',
    rol: NombreRol.ADMINISTRADOR,
    cambioPswd: false,
  },
  {
    key: 'admin.director.primaria',
    username: 'admin.director.primaria',
    ci: '1000011',
    nombre: 'Jorge',
    paterno: 'Lopez',
    materno: 'Mamani',
    rol: NombreRol.ADMINISTRADOR,
    cambioPswd: true,
  },
  {
    key: 'admin.secretaria.primaria',
    username: 'admin.secretaria.primaria',
    ci: '1000012',
    nombre: 'Sofia',
    paterno: 'Choque',
    materno: 'Cruz',
    rol: NombreRol.ADMINISTRADOR,
    cambioPswd: false,
  },
  {
    key: 'psicologo.orientador',
    username: 'psi.orientador',
    ci: '1000003',
    nombre: 'Marco',
    paterno: 'Quispe',
    materno: 'Flores',
    rol: NombreRol.PSICOLOGO,
    cambioPswd: false,
  },
  {
    key: 'doc.matematica',
    username: 'doc.matematica',
    ci: '2000001',
    nombre: 'Ricardo',
    paterno: 'Torrico',
    materno: 'Aguilar',
    rol: NombreRol.DOCENTE,
    cambioPswd: true,
  },
  {
    key: 'doc.lenguaje',
    username: 'doc.lenguaje',
    ci: '2000002',
    nombre: 'Patricia',
    paterno: 'Soliz',
    materno: 'Romero',
    rol: NombreRol.DOCENTE,
    cambioPswd: false,
  },
  {
    key: 'doc.ciencias',
    username: 'doc.ciencias',
    ci: '2000003',
    nombre: 'Fernando',
    paterno: 'Cabrera',
    materno: 'Limachi',
    rol: NombreRol.DOCENTE,
    cambioPswd: false,
  },
  {
    key: 'doc.orientacion',
    username: 'doc.orientacion',
    ci: '2000004',
    nombre: 'Gabriela',
    paterno: 'Montaño',
    materno: 'Paredes',
    rol: NombreRol.DOCENTE,
    cambioPswd: false,
  },
  {
    key: 'est.e1',
    username: 'est.e1',
    ci: '3000001',
    nombre: 'Diego',
    paterno: 'Castillo',
    materno: 'Nina',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: true,
  },
  {
    key: 'est.e2',
    username: 'est.e2',
    ci: '3000002',
    nombre: 'Sofía',
    paterno: 'Vega',
    materno: 'Ortiz',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e3',
    username: 'est.e3',
    ci: '3000003',
    nombre: 'Andrés',
    paterno: 'Poma',
    materno: 'Loza',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e4',
    username: 'est.e4',
    ci: '3000004',
    nombre: 'Valeria',
    paterno: 'Choque',
    materno: 'Mamani',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e5',
    username: 'est.e5',
    ci: '3000005',
    nombre: 'Javier',
    paterno: 'Soto',
    materno: 'Calvo',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e6',
    username: 'est.e6',
    ci: '3000006',
    nombre: 'Camila',
    paterno: 'Bustos',
    materno: 'Ramos',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e7',
    username: 'est.e7',
    ci: '3000007',
    nombre: 'Mateo',
    paterno: 'Guzmán',
    materno: 'Fernández',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e8',
    username: 'est.e8',
    ci: '3000008',
    nombre: 'Lucía',
    paterno: 'Alanoca',
    materno: 'Condori',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'est.e9',
    username: 'est.e9',
    ci: '3000009',
    nombre: 'Bruno',
    paterno: 'López',
    materno: 'Soto',
    rol: NombreRol.ESTUDIANTE,
    cambioPswd: false,
  },
  {
    key: 'tut.1',
    username: 'tut.1',
    ci: '4000001',
    nombre: 'Roberto',
    paterno: 'Castillo',
    materno: 'Nina',
    rol: NombreRol.TUTOR,
    cambioPswd: true,
  },
  {
    key: 'tut.2',
    username: 'tut.2',
    ci: '4000002',
    nombre: 'Elena',
    paterno: 'Vega',
    materno: 'Ortiz',
    rol: NombreRol.TUTOR,
    cambioPswd: false,
  },
  {
    key: 'tut.3',
    username: 'tut.3',
    ci: '4000003',
    nombre: 'Héctor',
    paterno: 'Poma',
    materno: 'Loza',
    rol: NombreRol.TUTOR,
    cambioPswd: false,
  },
  {
    key: 'tut.4',
    username: 'tut.4',
    ci: '4000004',
    nombre: 'Rosa',
    paterno: 'Choque',
    materno: 'Mamani',
    rol: NombreRol.TUTOR,
    cambioPswd: false,
  },
  {
    key: 'tut.5',
    username: 'tut.5',
    ci: '4000005',
    nombre: 'Julio',
    paterno: 'Bustos',
    materno: 'Ramos',
    rol: NombreRol.TUTOR,
    cambioPswd: false,
  },
  {
    key: 'tut.6',
    username: 'tut.6',
    ci: '4000006',
    nombre: 'María',
    paterno: 'Guzmán',
    materno: 'Fernández',
    rol: NombreRol.TUTOR,
    cambioPswd: false,
  },
];

export const MATERIAS = [
  {
    key: 'matematica',
    nombre: 'Matemática',
    descripcion: 'Álgebra, geometría y análisis básico',
    cargaHoraria: 6,
  },
  {
    key: 'lenguaje',
    nombre: 'Lenguaje y Literatura',
    descripcion: 'Comunicación y comprensión lectora',
    cargaHoraria: 5,
  },
  {
    key: 'ciencias-nat',
    nombre: 'Ciencias Naturales',
    descripcion: 'Biología, física y química introductoria',
    cargaHoraria: 4,
  },
  {
    key: 'ciencias-soc',
    nombre: 'Ciencias Sociales',
    descripcion: 'Historia y cívica boliviana',
    cargaHoraria: 3,
  },
  {
    key: 'ed-fisica',
    nombre: 'Educación Física',
    descripcion: 'Actividad física y deportes',
    cargaHoraria: 2,
  },
  {
    key: 'orientacion',
    nombre: 'Orientación Vocacional',
    descripcion: 'Exploración vocacional y habilidades',
    cargaHoraria: 2,
  },
] as const;

export const CATEGORIAS = [
  { key: 'ser', nombre: 'Ser', puntajeMax: '10.00' },
  { key: 'saber', nombre: 'Saber', puntajeMax: '45.00' },
  { key: 'hacer', nombre: 'Hacer', puntajeMax: '40.00' },
  {
    key: 'autoevaluacion',
    nombre: 'Autoevaluación',
    puntajeMax: '5.00',
  },
] as const;

export const MATERIAS_CON_NOTAS = [
  'matematica',
  'lenguaje',
  'ciencias-nat',
] as const;
