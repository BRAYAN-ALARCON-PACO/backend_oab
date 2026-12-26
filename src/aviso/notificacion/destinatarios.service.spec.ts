jest.mock('../../common/utils/fecha-la-paz.util', () => ({
  anioActualEnZonaLaPaz: () => 2025,
  anioDeCadenaFecha: (fecha: string) => Number(fecha.slice(0, 4)),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { DestinatariosService } from './destinatarios.service';

describe('DestinatariosService', () => {
  let service: DestinatariosService;
  let supervisa: jest.Mocked<Pick<SupervisaService, 'idsTutoresDeEstudiante'>>;
  let inscripcionRepo: { findOne: jest.Mock };
  let asesoraRepo: { find: jest.Mock };

  beforeEach(async () => {
    supervisa = { idsTutoresDeEstudiante: jest.fn() };
    inscripcionRepo = { findOne: jest.fn() };
    asesoraRepo = { find: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DestinatariosService,
        { provide: SupervisaService, useValue: supervisa },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: getRepositoryToken(Asesora), useValue: asesoraRepo },
        { provide: getRepositoryToken(Usuario), useValue: {} },
      ],
    }).compile();

    service = module.get(DestinatariosService);
  });

  it('destinatariosAlerta incluye estudiante, tutores y asesor de gestión', async () => {
    inscripcionRepo.findOne.mockResolvedValue({
      idUsuarioEstudiante: 10,
      idGrado: 1,
      idParalelo: 2,
    });
    supervisa.idsTutoresDeEstudiante.mockResolvedValue([20, 21]);
    asesoraRepo.find.mockResolvedValue([
      { idUsuarioDocente: 30, fecha: '2025-01-01' },
      { idUsuarioDocente: 99, fecha: '2024-01-01' },
    ]);

    const ids = await service.destinatariosAlerta(1);
    expect(ids.sort((a, b) => a - b)).toEqual([10, 20, 21, 30]);
  });

  it('destinatariosCitacion omite asesor si el emisor es asesor', async () => {
    inscripcionRepo.findOne.mockResolvedValue({
      idGrado: 1,
      idParalelo: 2,
      idUsuarioEstudiante: 10,
    });
    supervisa.idsTutoresDeEstudiante.mockResolvedValue([20]);
    asesoraRepo.find.mockResolvedValue([
      { idUsuarioDocente: 30, fecha: '2025-06-01' },
    ]);

    const ids = await service.destinatariosCitacion(1, 30);
    expect(ids).toEqual([20]);
  });

  it('destinatariosCitacion notifica asesor si emisor ajeno', async () => {
    inscripcionRepo.findOne.mockResolvedValue({
      idGrado: 1,
      idParalelo: 2,
      idUsuarioEstudiante: 10,
    });
    supervisa.idsTutoresDeEstudiante.mockResolvedValue([20]);
    asesoraRepo.find.mockResolvedValue([
      { idUsuarioDocente: 30, fecha: '2025-06-01' },
    ]);

    const ids = await service.destinatariosCitacion(1, 40);
    expect(ids.sort((a, b) => a - b)).toEqual([20, 30]);
  });
});
