import { Controller, Get, Query } from '@nestjs/common';
import { Cargos } from '../common/decorators/cargos.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { ListarLogActividadQueryDto } from './dto/log-actividad-query.dto';
import { LogActividadService } from './log-actividad.service';

@Controller('log-actividad')
@Roles(NombreRol.ADMINISTRADOR)
@Cargos(CargoAdministrador.DIRECCION)
export class LogActividadController {
  constructor(private readonly logActividadService: LogActividadService) {}

  @Get()
  listar(@Query() query: ListarLogActividadQueryDto) {
    return this.logActividadService.listarPaginado(query);
  }
}
