import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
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

function codigo(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim();
}

export class CrearDimensionDto {
  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion: string | null;

  @Transform(({ value }: { value: unknown }) => codigo(value))
  @IsString()
  @IsNotEmpty({ message: 'El código es obligatorio' })
  @MaxLength(30)
  codigo: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(150)
  nombre: string;

  @Type(() => Number)
  @IsInt({ message: 'El test debe ser un identificador entero' })
  @Min(1)
  idTest: number;
}

export class ActualizarDimensionDto {
  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion?: string | null;

  @Transform(({ value }: { value: unknown }) => codigo(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El código no puede estar vacío' })
  @MaxLength(30)
  codigo?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  @MaxLength(150)
  nombre?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El test debe ser un identificador entero' })
  @Min(1)
  idTest?: number;
}
