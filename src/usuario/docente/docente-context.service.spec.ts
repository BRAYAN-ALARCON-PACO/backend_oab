import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { DocenteContextService } from './docente-context.service';

describe('DocenteContextService', () => {
  let service: DocenteContextService;
  const dictaRepo = { find: jest.fn(), findOne: jest.fn() };
  const asesoraRepo = { find: jest.fn() };
  const inscripcionRepo = { findOne: jest.fn() };
  const trimestreRepo = { find: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        DocenteContextService,
        { provide: getRepositoryToken(Dicta), useValue: dictaRepo },
        { provide: getRepositoryToken(Asesora), useValue: asesoraRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: getRepositoryToken(Trimestre), useValue: trimestreRepo },
      ],
    }).compile();
    service = module.get(DocenteContextService);
    jest.clearAllMocks();
  });

  it('filtra dicta por gestión en horario', async () => {
    dictaRepo.find.mockResolvedValue([
      {
        idDia: 1,
        horaIni: '08:00',
        horaFin: '09:00',
        fecha: '2026-02-01',
        idMateria: 1,
        dia: { nombre: 'Lunes' },
        materia: { nombre: 'Mat', cargaHoraria: 4 },
        docente: { usuario: { nombre: 'A', paterno: 'B', materno: '' } },
      },
      {
        idDia: 2,
        horaIni: '08:00',
        horaFin: '09:00',
        fecha: '2025-02-01',
        idMateria: 2,
        dia: { nombre: 'Martes' },
        materia: { nombre: 'Old', cargaHoraria: 4 },
        docente: { usuario: { nombre: 'A', paterno: 'B', materno: '' } },
      },
    ]);
    const res = await service.horarioDocente(1, 2026);
    expect(res.bloques).toHaveLength(1);
    expect(res.bloques[0].materia.nombre).toBe('Mat');
  });
});
