import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PrioridadActividad } from '../enums/prioridad-actividad.enum';

function descripcion(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim();
}

export class CrearActividadDto {
  @Transform(({ value }: { value: unknown }) => descripcion(value))
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(5000)
  descripcion: string;

  @IsEnum(PrioridadActividad, {
    message: 'La prioridad debe ser ALTA, MEDIA o BAJA',
  })
  prioridad: PrioridadActividad;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El puntaje máximo debe ser un número' },
  )
  @Min(0.01)
  @Max(9999.99)
  puntajeMax: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El peso porcentaje debe ser un número' },
  )
  @Min(0.01)
  @Max(100)
  pesoPorcentaje: number;

  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idMateria: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idUsuarioDocente: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idTrimestre: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idCategoria: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idGrado: number;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idParalelo: number;
}

export class ActualizarActividadDto {
  @Transform(({ value }: { value: unknown }) => descripcion(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @MaxLength(5000)
  descripcion?: string;

  @IsOptional()
  @IsEnum(PrioridadActividad, {
    message: 'La prioridad debe ser ALTA, MEDIA o BAJA',
  })
  prioridad?: PrioridadActividad;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(9999.99)
  puntajeMax?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  pesoPorcentaje?: number;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idMateria?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idUsuarioDocente?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idTrimestre?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idCategoria?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idGrado?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idParalelo?: number;
}