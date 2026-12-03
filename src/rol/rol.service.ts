import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { ActualizarRolDto, CrearRolDto } from './dto/rol.dto';
import { Rol } from './entities/rol.entity';

@Injectable()
export class RolService {
  constructor(
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
  ) {}

  async crear(dto: CrearRolDto): Promise<Rol> {
    const nombre = dto.nombre.trim().toLowerCase();
    const existente = await this.rolRepo.findOne({ where: { nombre } });
    if (existente) {
      throw new ConflictException('Ya existe un rol con ese nombre');
    }
    const rol = this.rolRepo.create({
      nombre,
      activo: dto.activo ?? true,
      descripcion: dto.descripcion?.trim() || null,
    });
    return this.rolRepo.save(rol);
  }

  listar(): Promise<Rol[]> {
    return this.rolRepo.find({ order: { idRol: 'ASC' } });
  }

  async obtener(idRol: number): Promise<Rol> {
    const rol = await this.rolRepo.findOne({ where: { idRol } });
    if (!rol) {
      throw new NotFoundException('Rol no encontrado');
    }
    return rol;
  }

  async actualizar(idRol: number, dto: ActualizarRolDto): Promise<Rol> {
    const rol = await this.obtener(idRol);

    if (dto.nombre !== undefined) {
      const nombre = dto.nombre.trim().toLowerCase();
      if (nombre !== rol.nombre) {
        if ((Object.values(NombreRol) as string[]).includes(rol.nombre)) {
          throw new BadRequestException(
            'No se puede renombrar un rol del sistema',
          );
        }
        const otro = await this.rolRepo.findOne({ where: { nombre } });
        if (otro) {
          throw new ConflictException('Ya existe un rol con ese nombre');
        }
        rol.nombre = nombre;
      }
    }

    if (dto.activo === false && rol.nombre === `${NombreRol.ADMINISTRADOR}`) {
      throw new BadRequestException(
        'No se puede desactivar el rol administrador',
      );
    }
    if (dto.activo !== undefined) {
      rol.activo = dto.activo;
    }
    if (dto.descripcion !== undefined) {
      rol.descripcion = dto.descripcion?.trim() || null;
    }

    return this.rolRepo.save(rol);
  }
}
