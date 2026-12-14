import { Module } from '@nestjs/common';
import { DiaModule } from './dia/dia.module';
import { DictaModule } from './dicta/dicta.module';
import { AsesoraModule } from './asesora/asesora.module';

@Module({
  imports: [DiaModule, DictaModule, AsesoraModule],
})
export class AsignacionModule {}
