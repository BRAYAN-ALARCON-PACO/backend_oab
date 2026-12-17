import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Dia } from '../dia/entities/dia.entity';
import { Dicta } from './entities/dicta.entity';
import { DictaController } from './dicta.controller';
import { DictaTutorController } from './dicta-tutor.controller';
import { DictaService } from './dicta.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Dicta,
      Paralelo,
      Docente,
      Materia,
      Dia,
      Inscripcion,
    ]),
    LogActividadModule,
    forwardRef(() => SupervisaModule),
  ],
  controllers: [DictaController, DictaTutorController],
  providers: [DictaService],
  exports: [DictaService, TypeOrmModule],
})
export class DictaModule {}
