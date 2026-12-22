import { Module } from '@nestjs/common';
import { TestModule } from './test/test.module';
import { PreguntaModule } from './pregunta/pregunta.module';
import { DimensionModule } from './dimension/dimension.module';
import { RespuestaModule } from './respuesta/respuesta.module';
import { CarreraModule } from './carrera/carrera.module';
import { InformeVocacionalModule } from './informe_vocacional/informe_vocacional.module';
import { OtorgaModule } from './otorga/otorga.module';
import { AsociaModule } from './asocia/asocia.module';
import { ApoyaModule } from './apoya/apoya.module';
import { OrientacionEstudianteModule } from './orientacion-estudiante.module';

@Module({
  imports: [
    TestModule,
    PreguntaModule,
    DimensionModule,
    RespuestaModule,
    CarreraModule,
    InformeVocacionalModule,
    OtorgaModule,
    AsociaModule,
    ApoyaModule,
    OrientacionEstudianteModule,
  ],
  exports: [OrientacionEstudianteModule, InformeVocacionalModule],
})
export class OrientacionModule {}
