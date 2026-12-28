import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Psicologo } from '../../usuario/psicologo/entities/psicologo.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { InformeVocacional } from './entities/informe_vocacional.entity';
import { InformeVocacionalController } from './informe_vocacional.controller';
import { InformeVocacionalService } from './informe_vocacional.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InformeVocacional,
      Estudiante,
      Psicologo,
    ]),
  ],
  controllers: [InformeVocacionalController],
  providers: [InformeVocacionalService],
  exports: [InformeVocacionalService],
})
export class InformeVocacionalModule {}
