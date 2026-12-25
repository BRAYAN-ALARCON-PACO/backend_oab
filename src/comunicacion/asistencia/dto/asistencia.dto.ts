import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
  ValidateIf,
} from 'class-validator';
import { EstadoAsistencia } from '../enums/estado-asistencia.enum';

export class CrearAsistenciaDto {
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @IsEnum(EstadoAsistencia, {
    message: 'El estado debe ser PRESENTE, ATRASO, FALTA o PERMISO',
  })
  estado: EstadoAsistencia;

  @Type(() => Number)
  @IsInt({ message: 'El estudiante debe ser un identificador entero' })
  @Min(1)
  idUsuarioEstudiante: number;

  @ValidateIf(
    (dto: CrearAsistenciaDto) => dto.estado === EstadoAsistencia.PERMISO,
  )
  @Type(() => Number)
  @IsInt({ message: 'El permiso debe ser un identificador entero' })
  @Min(1, { message: 'Debe indicar el permiso cuando el estado es PERMISO' })
  idPermiso?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  idMateria?: number | null;
}

export class ActualizarAsistenciaDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @IsOptional()
  @IsEnum(EstadoAsistencia, {
    message: 'El estado debe ser PRESENTE, ATRASO, FALTA o PERMISO',
  })
  estado?: EstadoAsistencia;

  @ValidateIf(
    (dto: ActualizarAsistenciaDto) => dto.estado === EstadoAsistencia.PERMISO,
  )
  @Type(() => Number)
  @IsInt({ message: 'El permiso debe ser un identificador entero' })
  @Min(1, { message: 'Debe indicar el permiso cuando el estado es PERMISO' })
  idPermiso?: number | null;
}
