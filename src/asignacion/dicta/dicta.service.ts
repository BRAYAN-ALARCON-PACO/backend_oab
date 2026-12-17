import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Dia } from '../dia/entities/dia.entity';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  nombreDiaSemanaEnZonaLaPaz,
  normalizarNombreDia,
} from '../../common/utils/fecha-la-paz.util';
import { buscarInscripcionVigente } from '../../common/utils/inscripcion-vigente.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { cursoDesdeInscripcion } from '../../usuario/supervisa/dto/supervisa-publico';
import { ClaveDictaDto, CrearDictaDto } from './dto/dicta.dto';
import { dictaPublico, RELACIONES_DICTA } from './dto/dicta-publico';
import {
  bloqueHorarioTutorDesdeDicta,
  HorarioTutorPublico,
  RELACIONES_DICTA_TUTOR,
} from './dto/dicta-tutor-publico';
import { Dicta } from './entities/dicta.entity';

const RELACIONES_INSCRIPCION_CURSO = {
  paralelo: { grado: { nivel: true } },
} as const;

@Injectable()
export class DictaService {
  constructor(
    @InjectRepository(Dicta)
    private readonly dictaRepo: Repository<Dicta>,
    @InjectRepository(Paralelo)
    private readonly paraleloRepo: Repository<Paralelo>,
    @InjectRepository(Docente)
    private readonly docenteRepo: Repository<Docente>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Dia)
    private readonly diaRepo: Repository<Dia>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
  ) {}

  async horarioTutorPorEstudiante(
    idUsuarioEstudiante: number,
  ): Promise<HorarioTutorPublico> {
    const inscripcion = await buscarInscripcionVigente(
      this.inscripcionRepo,
      idUsuarioEstudiante,
      RELACIONES_INSCRIPCION_CURSO,
    );
    if (!inscripcion) {
      return { curso: null, bloques: [] };
    }
    const curso = cursoDesdeInscripcion(inscripcion);
    const anioVigente = anioActualEnZonaLaPaz();
    const registros = await this.dictaRepo.find({
      where: {
        idGrado: inscripcion.idGrado,
        idParalelo: inscripcion.idParalelo,
      },
      relations: RELACIONES_DICTA_TUTOR,
      order: { idDia: 'ASC', horaIni: 'ASC' },
    });
    const bloques = registros
      .filter((item) => anioDeCadenaFecha(item.fecha) === anioVigente)
      .map((item) => bloqueHorarioTutorDesdeDicta(item));
    return { curso, bloques };
  }

  filtrarBloquesDiaActual(
    bloques: HorarioTutorPublico['bloques'],
  ): HorarioTutorPublico['bloques'] {
    const hoy = normalizarNombreDia(nombreDiaSemanaEnZonaLaPaz());
    return bloques.filter((bloque) => normalizarNombreDia(bloque.dia) === hoy);
  }

  async crear(dto: CrearDictaDto) {
    this.assertRangoHoras(dto.horaIni, dto.horaFin);
    await this.assertReferencias(dto);
    const existente = await this.dictaRepo.findOne({
      where: this.claveWhere(dto),
    });
    if (existente) {
      throw new ConflictException('Ya existe ese registro de dictado');
    }
    await this.dictaRepo.save(this.dictaRepo.create(dto));
    return this.obtenerPorClave(dto);
  }

  async listar() {
    const registros = await this.dictaRepo.find({
      relations: RELACIONES_DICTA,
      order: {
        fecha: 'ASC',
        horaIni: 'ASC',
        idGrado: 'ASC',
        idParalelo: 'ASC',
      },
    });
    return registros.map((registro) => dictaPublico(registro));
  }

  listarPorDocente(idUsuarioDocente: number) {
    return this.listarFiltrado({ idUsuarioDocente });
  }

  listarPorParalelo(idGrado: number, idParalelo: number) {
    return this.listarFiltrado({ idGrado, idParalelo });
  }

  async obtenerPorClave(clave: ClaveDictaDto) {
    const registro = await this.buscar(clave);
    return dictaPublico(registro);
  }

  async eliminar(clave: ClaveDictaDto) {
    const registro = await this.buscar(clave);
    await this.dictaRepo.remove(registro);
    return { message: 'Registro de dictado eliminado' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Dicta>) {
    const registros = await this.dictaRepo.find({
      where,
      relations: RELACIONES_DICTA,
      order: {
        fecha: 'ASC',
        horaIni: 'ASC',
        idGrado: 'ASC',
        idParalelo: 'ASC',
      },
    });
    return registros.map((registro) => dictaPublico(registro));
  }

  private async buscar(clave: ClaveDictaDto): Promise<Dicta> {
    const registro = await this.dictaRepo.findOne({
      where: this.claveWhere(clave),
      relations: RELACIONES_DICTA,
    });
    if (!registro) {
      throw new NotFoundException('Registro de dictado no encontrado');
    }
    return registro;
  }

  private claveWhere(clave: ClaveDictaDto): FindOptionsWhere<Dicta> {
    return {
      idGrado: clave.idGrado,
      idParalelo: clave.idParalelo,
      idUsuarioDocente: clave.idUsuarioDocente,
      idMateria: clave.idMateria,
      idDia: clave.idDia,
      fecha: clave.fecha,
      horaIni: clave.horaIni,
      horaFin: clave.horaFin,
    };
  }

  private async assertReferencias(dto: CrearDictaDto): Promise<void> {
    const paralelo = await this.paraleloRepo.exist({
      where: { idGrado: dto.idGrado, idParalelo: dto.idParalelo },
    });
    if (!paralelo) {
      throw new NotFoundException('Paralelo no encontrado');
    }
    const docente = await this.docenteRepo.exist({
      where: { idUsuarioDocente: dto.idUsuarioDocente },
    });
    if (!docente) {
      throw new NotFoundException('Docente no encontrado');
    }
    const materia = await this.materiaRepo.exist({
      where: { idMateria: dto.idMateria },
    });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }
    const dia = await this.diaRepo.exist({
      where: { idDia: dto.idDia },
    });
    if (!dia) {
      throw new NotFoundException('Día no encontrado');
    }
  }

  private assertRangoHoras(horaIni: string, horaFin: string): void {
    if (horaFin <= horaIni) {
      throw new BadRequestException(
        'La hora de fin debe ser posterior a la hora de inicio',
      );
    }
  }
}
