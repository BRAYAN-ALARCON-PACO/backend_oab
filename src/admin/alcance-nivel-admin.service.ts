import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';

const MSG_SIN_NIVEL = 'Tu cuenta de administrador no tiene un nivel asignado';

@Injectable()
export class AlcanceNivelAdminService {
  constructor(
    @InjectRepository(Administrador)
    private readonly administradorRepo: Repository<Administrador>,
    @InjectRepository(Grado)
    private readonly gradoRepo: Repository<Grado>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
  ) {}

  async nivelDe(idUsuarioAdministrador: number): Promise<number | null> {
    const admin = await this.administradorRepo.findOne({
      where: { idUsuarioAdministrador },
      select: ['idNivel'],
    });
    return admin?.idNivel ?? null;
  }

  async assertNivelAsignado(idUsuarioAdministrador: number): Promise<number> {
    const idNivel = await this.nivelDe(idUsuarioAdministrador);
    if (idNivel == null) {
      throw new ForbiddenException(MSG_SIN_NIVEL);
    }
    return idNivel;
  }

  async assertNivel(
    idUsuarioAdministrador: number,
    idNivelObjetivo: number,
  ): Promise<void> {
    const propio = await this.assertNivelAsignado(idUsuarioAdministrador);
    if (propio !== idNivelObjetivo) {
      throw new ForbiddenException(
        'No tiene permiso para operar sobre este nivel',
      );
    }
  }

  async assertGrado(
    idUsuarioAdministrador: number,
    idGrado: number,
  ): Promise<Grado> {
    const idNivel = await this.assertNivelAsignado(idUsuarioAdministrador);
    const grado = await this.gradoRepo.findOne({ where: { idGrado } });
    if (!grado) {
      throw new NotFoundException('Grado no encontrado');
    }
    if (grado.idNivel !== idNivel) {
      throw new ForbiddenException(
        'No tiene permiso para operar sobre este grado',
      );
    }
    return grado;
  }

  async assertParalelo(
    idUsuarioAdministrador: number,
    idGrado: number,
    idParalelo: number,
  ): Promise<void> {
    await this.assertGrado(idUsuarioAdministrador, idGrado);
    const paralelo = await this.paraleloRepo.findOne({
      where: { idGrado, idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
  }
}
