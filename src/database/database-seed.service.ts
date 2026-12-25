import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import {
  BCRYPT_ROUNDS,
  CI_VALIDO,
  PASSWORD_FUERTE,
  USERNAME_VALIDO,
} from '../common/constants/auth.constants';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Rol } from '../rol/entities/rol.entity';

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
  {
    nombre: NombreRol.PSICOLOGO,
    descripcion:
      'Administra el test vocacional y el catálogo de carreras, y revisa y aprueba los informes de orientación',
  },
];

@Injectable()
export class DatabaseSeedService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeedService.name);

  constructor(
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.sembrarRoles();
    await this.sembrarAdministrador();
  }

  private async sembrarRoles(): Promise<void> {
    for (const rol of ROLES_INICIALES) {
      const existe = await this.rolRepo.findOne({
        where: { nombre: rol.nombre },
      });
      if (!existe) {
        await this.rolRepo.save(this.rolRepo.create({ ...rol, activo: true }));
      }
    }
  }

  private async sembrarAdministrador(): Promise<void> {
    const yaHayAdmin = await this.administradorRepo.exist();
    if (yaHayAdmin) {
      return;
    }

    const username = this.config.getOrThrow<string>('SEED_ADMIN_USERNAME');
    const password = this.config.getOrThrow<string>('SEED_ADMIN_PASSWORD');
    const ci = this.config.getOrThrow<string>('SEED_ADMIN_CI').toUpperCase();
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

    const rol = await this.rolRepo.findOne({
      where: { nombre: NombreRol.ADMINISTRADOR },
    });
    if (!rol) {
      throw new Error(
        'No se encontró el rol administrador para la cuenta inicial',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const usuario = await manager.save(
        manager.create(Usuario, {
          nombre: this.config.get<string>('SEED_ADMIN_NOMBRE') ?? 'Admin',
          paterno: this.config.get<string>('SEED_ADMIN_PATERNO') ?? 'Sistema',
          materno: null,
          username: username.trim().toLowerCase(),
          password: await bcrypt.hash(password, BCRYPT_ROUNDS),
          ci,
          cambioPswd: true,
          rol,
        }),
      );
      await manager.save(
        manager.create(Administrador, {
          idUsuarioAdministrador: usuario.idUsuario,
          usuario,
          cargo:
            (this.config.get<string>('SEED_ADMIN_CARGO') as
              | CargoAdministrador
              | undefined) ?? CargoAdministrador.DIRECCION,
          descripcion: 'Cuenta inicial generada al arrancar el sistema',
        }),
      );
    });

    this.logger.log(
      `Cuenta administrador inicial creada (${username}). Debe cambiar la contraseña en el primer acceso.`,
    );
  }
}
