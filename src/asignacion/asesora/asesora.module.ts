import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Asesora } from './entities/asesora.entity';
import { AsesoraController } from './asesora.controller';
import { AsesoraService } from './asesora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Asesora, Paralelo, Docente])],
  controllers: [AsesoraController],
  providers: [AsesoraService],
  exports: [AsesoraService, TypeOrmModule],
})
export class AsesoraModule {}
