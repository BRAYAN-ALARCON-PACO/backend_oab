import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../common/pipes/id.pipe';
import { ConsejoService } from './consejo.service';
import {
  ActualizarConsejoReporteDto,
  GenerarConsejoDto,
} from './dto/consejo.dto';

@Controller('consejo')
export class ConsejoController {
  constructor(private readonly consejoService: ConsejoService) {}

  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.consejoService.listarReportes();
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.consejoService.obtenerReporte(id);
  }

  @Post('generar')
  @Roles(NombreRol.ADMINISTRADOR)
  generar(
    @Body() dto: GenerarConsejoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.consejoService.generar(dto, usuario.idUsuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarConsejoReporteDto,
  ) {
    return this.consejoService.actualizarReporte(id, dto);
  }
}