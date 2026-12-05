import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsPositive,
} from 'class-validator';

export class CrearInscripcionDto {
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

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
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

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