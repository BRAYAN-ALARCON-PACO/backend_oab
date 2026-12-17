import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as fechaLaPaz from '../../common/utils/fecha-la-paz.util';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { PrioridadActividad } from '../actividad/enums/prioridad-actividad.enum';
import { Actividad } from '../actividad/entities/actividad.entity';
import { Evaluacion } from './entities/evaluacion.entity';
import { EvaluacionService } from './evaluacion.service';

describe('EvaluacionService (tutor notas)', () => {
  let service: EvaluacionService;
  let inscripcionRepo: { find: jest.Mock };
  let trimestreRepo: { find: jest.Mock };
  let evaluacionRepo: { find: jest.Mock };
  let actividadRepo: { find: jest.Mock };

  beforeEach(async () => {
    inscripcionRepo = { find: jest.fn() };
    trimestreRepo = { find: jest.fn() };
    evaluacionRepo = { find: jest.fn() };
    actividadRepo = { find: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EvaluacionService,
        { provide: getRepositoryToken(Evaluacion), useValue: evaluacionRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: getRepositoryToken(Actividad), useValue: actividadRepo },
        { provide: getRepositoryToken(Trimestre), useValue: trimestreRepo },
      ],
    }).compile();

    service = module.get(EvaluacionService);
    jest.spyOn(fechaLaPaz, 'anioActualEnZonaLaPaz').mockReturnValue(2026);
  });

  it('devuelve vacío sin inscripción vigente', async () => {
    inscripcionRepo.find.mockResolvedValue([]);
    const resultado = await service.notasTutorPorEstudiante(99);
    expect(resultado.curso).toBeNull();
    expect(resultado.materias).toEqual([]);
    expect(trimestreRepo.find).not.toHaveBeenCalled();
  });

  it('rechaza trimestre fuera de la gestión actual', async () => {
    inscripcionRepo.find.mockResolvedValue([
      {
        idInscripcion: 1,
        fecha: '2026-03-01',
        estado: true,
        idUsuarioEstudiante: 10,
        idGrado: 6,
        idParalelo: 1,
        paralelo: {
          nombre: 'A',
          grado: { nombre: '6°', nivel: { nombre: 'Sec', turno: 'mañana' } },
        },
      },
    ]);
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 5,
        numero: 1,
        fechaIni: '2026-01-01',
        fechaFin: '2026-04-01',
        estado: true,
      },
    ]);
    evaluacionRepo.find.mockResolvedValue([]);

    await expect(
      service.notasTutorPorEstudiante(10, 99),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('arma materias con aporte por categoría', async () => {
    inscripcionRepo.find.mockResolvedValue([
      {
        idInscripcion: 1,
        fecha: '2026-03-01',
        estado: true,
        idUsuarioEstudiante: 10,
        idGrado: 6,
        idParalelo: 1,
        paralelo: {
          nombre: 'A',
          grado: { nombre: '6°', nivel: { nombre: 'Sec', turno: 'mañana' } },
        },
      },
    ]);
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 5,
        numero: 1,
        fechaIni: '2026-01-01',
        fechaFin: '2026-04-01',
        estado: true,
      },
    ]);
    evaluacionRepo.find.mockResolvedValue([
      {
        idActividad: 100,
        nota: '40.00',
        actividad: {
          idTrimestre: 5,
          idGrado: 6,
          idParalelo: 1,
        },
      },
    ]);
    actividadRepo.find.mockResolvedValue([
      {
        idActividad: 100,
        idMateria: 2,
        idCategoria: 3,
        descripcion: 'Examen',
        prioridad: PrioridadActividad.ALTA,
        fecha: '2026-02-10',
        puntajeMax: '45.00',
        pesoPorcentaje: '45.00',
        materia: { nombre: 'Lenguaje' },
        categoria: { nombre: 'Saber', puntajeMax: '45.00' },
      },
    ]);

    const resultado = await service.notasTutorPorEstudiante(10);
    expect(resultado.promedioGeneral).toBe(40);
    expect(resultado.materiasEvaluadas).toBe(1);
    expect(resultado.materias[0].notaTrimestre).toBe(40);
    expect(resultado.materias[0].categorias[0].aporte).toBe(40);
  });
});
