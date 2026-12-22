import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Citacion } from './entities/citacion.entity';
import { CitacionService } from './citacion.service';

describe('CitacionService (acceso estudiante)', () => {
  let service: CitacionService;

  const citacionRepo = { find: jest.fn().mockResolvedValue([]), findOne: jest.fn() };
  const inscripcionRepo = {
    find: jest.fn().mockResolvedValue([{ idInscripcion: 1 }]),
    findOne: jest.fn(),
  };
  const docenteRepo = { findOne: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitacionService,
        { provide: getRepositoryToken(Citacion), useValue: citacionRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: getRepositoryToken(Docente), useValue: docenteRepo },
        {
          provide: SupervisaService,
          useValue: { assertTutorSupervisa: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<CitacionService>(CitacionService);
  });

  it('estudiante solo consulta su propio idUsuarioEstudiante', async () => {
    const estudiante = { idUsuario: 12, rol: NombreRol.ESTUDIANTE };
    await service.listarPorEstudiante(12, estudiante);
    expect(citacionRepo.find).toHaveBeenCalled();
  });

  it('estudiante ajeno recibe NotFoundException', async () => {
    const estudiante = { idUsuario: 12, rol: NombreRol.ESTUDIANTE };
    await expect(service.listarPorEstudiante(99, estudiante)).rejects.toThrow(
      NotFoundException,
    );
  });
});