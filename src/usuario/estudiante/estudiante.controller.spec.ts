import { Test, TestingModule } from '@nestjs/testing';
import { DictaService } from '../../asignacion/dicta/dicta.service';
import { ComunicadoService } from '../../aviso/comunicado/comunicado.service';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import { AlertaService } from '../../comunicacion/alerta/alerta.service';
import { AsistenciaService } from '../../comunicacion/asistencia/asistencia.service';
import { CitacionService } from '../../comunicacion/citacion/citacion.service';
import { ObservacionService } from '../../comunicacion/observacion/observacion.service';
import { SupervisaTutorDashboardService } from '../supervisa/supervisa-tutor-dashboard.service';
import { InformeVocacionalService } from '../../orientacion/informe_vocacional/informe_vocacional.service';
import { OrientacionEstudianteService } from '../../orientacion/orientacion-estudiante.service';
import { EstudianteController } from './estudiante.controller';
import { EstudianteService } from './estudiante.service';

describe('EstudianteController', () => {
  let controller: EstudianteController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EstudianteController],
      providers: [
        { provide: EstudianteService, useValue: {} },
        { provide: SupervisaTutorDashboardService, useValue: {} },
        { provide: EvaluacionService, useValue: {} },
        { provide: DictaService, useValue: {} },
        { provide: AsistenciaService, useValue: {} },
        { provide: ObservacionService, useValue: {} },
        { provide: CitacionService, useValue: {} },
        { provide: ComunicadoService, useValue: {} },
        { provide: AlertaService, useValue: {} },
        { provide: OrientacionEstudianteService, useValue: {} },
        { provide: InformeVocacionalService, useValue: {} },
      ],
    }).compile();

    controller = module.get<EstudianteController>(EstudianteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
