import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { CitacionController } from './citacion.controller';
import { CitacionService } from './citacion.service';
import { Citacion } from './entities/citacion.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Citacion, Inscripcion, Docente]),
    SupervisaModule,
  ],
  controllers: [CitacionController],
  providers: [CitacionService],
})
export class CitacionModule {}
