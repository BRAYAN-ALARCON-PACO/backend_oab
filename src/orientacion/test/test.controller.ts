import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarTestDto, CrearTestDto } from './dto/test.dto';
import { TestService } from './test.service';

@Controller('test')
export class TestController {
  constructor(private readonly testService: TestService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearTestDto) {
    return this.testService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar(@Query('tipo') tipo?: string) {
    if (tipo) {
      return this.testService.listarPorTipo(tipo);
    }
    return this.testService.listar();
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Param('id', IdPipe) id: number) {
    return this.testService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(@Param('id', IdPipe) id: number, @Body() dto: ActualizarTestDto) {
    return this.testService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.testService.eliminar(id);
  }
}
