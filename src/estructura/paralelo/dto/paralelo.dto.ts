import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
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

export class CrearParaleloDto {
  @Type(() => Number)
  @IsInt({ message: 'El id del grado debe ser un número entero' })
  @IsPositive()
  idGrado: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del paralelo debe ser un número entero' })
  @IsPositive()
  idParalelo: number;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre del paralelo es obligatorio' })
  @MaxLength(50)
  nombre: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion: string | null;
}

export class ActualizarParaleloDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre del paralelo no puede estar vacío' })
  @MaxLength(50)
  nombre?: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;
}
