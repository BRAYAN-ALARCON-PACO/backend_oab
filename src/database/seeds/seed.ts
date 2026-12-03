import 'dotenv/config';
import bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  BCRYPT_ROUNDS,
  CI_VALIDO,
  PASSWORD_FUERTE,
  USERNAME_VALIDO,
} from '../../common/constants/auth.constants';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { LogActividad } from '../../log-actividad/entities/log-actividad.entity';
import { Rol } from '../../rol/entities/rol.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';

const ROLES_INICIALES: Array<{ nombre: NombreRol; descripcion: string }> = [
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
];

async function seed() {
  const ssl =
    process.env.DB_SSL === 'true' || process.env.DB_SSL === '1'
      ? { rejectUnauthorized: false }
      : false;

  const synchronize =
    process.env.DB_SYNCHRONIZE !== 'false' &&
    process.env.DB_SYNCHRONIZE !== '0';

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME,
    entities: [
      Rol,
      Usuario,
      Administrador,
      Docente,
      Estudiante,
      Tutor,
      LogActividad,
    ],
    synchronize,
    ssl,
  });

  await dataSource.initialize();
  console.log(
    synchronize
      ? 'Conectado a la base de datos (synchronize activo)'
      : 'Conectado a la base de datos',
  );

  try {
    const rolRepo = dataSource.getRepository(Rol);
    for (const rol of ROLES_INICIALES) {
      const existe = await rolRepo.findOne({ where: { nombre: rol.nombre } });
      if (!existe) {
        await rolRepo.save(rolRepo.create({ ...rol, activo: true }));
        console.log(`Rol creado: ${rol.nombre}`);
      } else {
        console.log(`Rol ya existe: ${rol.nombre}`);
      }
    }

    const adminRepo = dataSource.getRepository(Administrador);
    const yaHayAdmin = await adminRepo.exist();
    if (yaHayAdmin) {
      console.log('Ya existe al menos un administrador; no se crea seed admin');
      return;
    }

    const username = (process.env.SEED_ADMIN_USERNAME ?? 'admin').trim();
    const password = process.env.SEED_ADMIN_PASSWORD ?? 'Admin123*';
    const ci = (process.env.SEED_ADMIN_CI ?? '0000001').toUpperCase();

    if (!USERNAME_VALIDO.test(username)) {
      throw new Error('SEED_ADMIN_USERNAME no cumple el formato esperado');
    }
    if (!PASSWORD_FUERTE.test(password) || password.length < 8) {
      throw new Error(
        'SEED_ADMIN_PASSWORD debe tener mayúscula, minúscula, número y símbolo (@$!%*?&)',
      );
    }
    if (!CI_VALIDO.test(ci)) {
      throw new Error('SEED_ADMIN_CI no cumple el formato esperado');
    }

    const rolAdmin = await rolRepo.findOne({
      where: { nombre: NombreRol.ADMINISTRADOR },
    });
    if (!rolAdmin) {
      throw new Error('No se encontró el rol administrador');
    }

    await dataSource.transaction(async (manager) => {
      const usuario = await manager.save(
        manager.create(Usuario, {
          nombre: process.env.SEED_ADMIN_NOMBRE ?? 'Admin',
          paterno: process.env.SEED_ADMIN_PATERNO ?? 'Sistema',
          materno: null,
          username: username.toLowerCase(),
          password: await bcrypt.hash(password, BCRYPT_ROUNDS),
          ci,
          cambioPswd: true,
          rol: rolAdmin,
        }),
      );
      await manager.save(
        manager.create(Administrador, {
          idUsuarioAdministrador: usuario.idUsuario,
          usuario,
          cargo: process.env.SEED_ADMIN_CARGO ?? 'Administrador general',
          descripcion: 'Cuenta inicial generada por npm run seed',
        }),
      );
    });

    console.log(`Administrador inicial creado: ${username}`);
  } finally {
    await dataSource.destroy();
  }
}

seed()
  .then(() => {
    console.log('Seed finalizado');
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error('Error en seed:', error);
    process.exit(1);
  });
