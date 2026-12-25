import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
} from 'class-validator';
import { EstadoInscripcion } from '../enums/estado-inscripcion.enum';

export class CrearInscripcionDto {
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @IsOptional()
  @IsEnum(EstadoInscripcion, { message: 'Estado de inscripción no válido' })
  estado?: EstadoInscripcion;

  @Type(() => Number)
  @IsInt({ message: 'El id del estudiante debe ser un número entero' })
  @IsPositive()
  idUsuarioEstudiante: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del grado debe ser un número entero' })
  @IsPositive()
  idGrado: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del paralelo debe ser un número entero' })
  @IsPositive()
  idParalelo: number;
}

export class ActualizarInscripcionDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @IsOptional()
  @IsEnum(EstadoInscripcion, { message: 'Estado de inscripción no válido' })
  estado?: EstadoInscripcion;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El id del estudiante debe ser un número entero' })
  @IsPositive()
  idUsuarioEstudiante?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El id del grado debe ser un número entero' })
  @IsPositive()
  idGrado?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El id del paralelo debe ser un número entero' })
  @IsPositive()
  idParalelo?: number;
}
