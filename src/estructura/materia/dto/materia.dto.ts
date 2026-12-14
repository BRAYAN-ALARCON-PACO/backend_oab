import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function descripcionOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearMateriaDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la materia es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion: string | null;

  @Type(() => Number)
  @IsInt({ message: 'La carga horaria debe ser un número entero' })
  @Min(1, { message: 'La carga horaria debe ser al menos 1 hora' })
  @Max(80, { message: 'La carga horaria no puede superar 80 horas' })
  cargaHoraria: number;
}

export class ActualizarMateriaDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la materia no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La carga horaria debe ser un número entero' })
  @Min(1)
  @Max(80)
  cargaHoraria?: number;
}
