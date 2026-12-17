import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as fechaLaPaz from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Dia } from '../dia/entities/dia.entity';
import { Dicta } from './entities/dicta.entity';
import { DictaService } from './dicta.service';

describe('DictaService (tutor)', () => {
  let service: DictaService;
  let inscripcionRepo: { find: jest.Mock };
  let dictaRepo: { find: jest.Mock };

  beforeEach(async () => {
    inscripcionRepo = { find: jest.fn() };
    dictaRepo = { find: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DictaService,
        { provide: getRepositoryToken(Dicta), useValue: dictaRepo },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Dia), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
      ],
    }).compile();

    service = module.get<DictaService>(DictaService);
    jest.spyOn(fechaLaPaz, 'anioActualEnZonaLaPaz').mockReturnValue(2026);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('devuelve curso null y bloques vacíos sin inscripción vigente', async () => {
    inscripcionRepo.find.mockResolvedValue([]);
    const resultado = await service.horarioTutorPorEstudiante(10);
    expect(resultado).toEqual({ curso: null, bloques: [] });
    expect(dictaRepo.find).not.toHaveBeenCalled();
  });

  it('devuelve bloques del paralelo vigente filtrados por año gestión', async () => {
    inscripcionRepo.find.mockResolvedValue([
      {
        idInscripcion: 1,
        fecha: '2026-02-03',
        estado: true,
        idUsuarioEstudiante: 10,
        idGrado: 6,
        idParalelo: 1,
        paralelo: {
          nombre: 'A',
          grado: {
            nombre: '6°',
            nivel: { nombre: 'Secundaria', turno: 'mañana' },
          },
        },
      },
    ]);
    dictaRepo.find.mockResolvedValue([
      {
        idDia: 1,
        idMateria: 2,
        horaIni: '08:00:00',
        horaFin: '09:00:00',
        fecha: '2026-02-02',
        dia: { nombre: 'Lunes' },
        materia: { nombre: 'Matemática', cargaHoraria: 6 },
        docente: {
          usuario: { nombre: 'Ana', paterno: 'Paz', materno: 'López' },
        },
      },
      {
        idDia: 2,
        idMateria: 3,
        horaIni: '08:00:00',
        horaFin: '09:00:00',
        fecha: '2025-02-02',
        dia: { nombre: 'Martes' },
        materia: { nombre: 'Historia', cargaHoraria: 3 },
        docente: {
          usuario: { nombre: 'Luis', paterno: 'Sol', materno: '' },
        },
      },
    ]);

    const resultado = await service.horarioTutorPorEstudiante(10);
    expect(resultado.curso?.paralelo).toBe('A');
    expect(resultado.bloques).toHaveLength(1);
    expect(resultado.bloques[0].materia.nombre).toBe('Matemática');
  });
});
