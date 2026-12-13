import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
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

export class CrearCategoriaDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la categoría es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El puntaje máximo debe ser un número' },
  )
  @Min(0.01, { message: 'El puntaje máximo debe ser mayor que cero' })
  @Max(9999.99, { message: 'El puntaje máximo no puede superar 9999.99' })
  puntajeMax: number;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion: string | null;

  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;
}

export class ActualizarCategoriaDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la categoría no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El puntaje máximo debe ser un número' },
  )
  @Min(0.01)
  @Max(9999.99)
  puntajeMax?: number;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha?: string;
}