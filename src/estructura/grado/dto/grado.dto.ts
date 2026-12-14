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

export class CrearGradoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre del grado es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion: string | null;

  @Type(() => Number)
  @IsInt({ message: 'El número del grado debe ser un entero' })
  @Min(1, { message: 'El número del grado debe ser al menos 1' })
  @Max(20, { message: 'El número del grado no puede ser mayor que 20' })
  numero: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del nivel debe ser un número entero' })
  @IsPositive()
  idNivel: number;
}

export class ActualizarGradoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre del grado no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El número del grado debe ser un entero' })
  @Min(1)
  @Max(20)
  numero?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El id del nivel debe ser un número entero' })
  @IsPositive()
  idNivel?: number;
}
