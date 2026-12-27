import { Controller, Get, Header } from '@nestjs/common';
import { PeriodoService } from './periodo.service';

@Controller('periodo')
export class PeriodoController {
  constructor(private readonly periodoService: PeriodoService) {}

  @Get('actual')
  @Header('Cache-Control', 'private, max-age=300')
  actual() {
    return this.periodoService.actual();
  }
}
