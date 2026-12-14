import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function enunciado(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearPreguntaDto {
  @Transform(({ value }: { value: unknown }) => enunciado(value))
  @IsString()
  @IsNotEmpty({ message: 'El enunciado es obligatorio' })
  @MaxLength(5000)
  enunciado: string;

  @IsOptional()
  @IsBoolean({ message: 'esInvertida debe ser verdadero o falso' })
  esInvertida?: boolean;

  @Type(() => Number)
  @IsInt({ message: 'El orden debe ser un número entero' })
  @Min(1, { message: 'El orden debe ser al menos 1' })
  @Max(9999, { message: 'El orden no puede superar 9999' })
  orden: number;

  @IsOptional()
  @IsBoolean({ message: 'activa debe ser verdadero o falso' })
  activa?: boolean;

  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension: number;
}

export class ActualizarPreguntaDto {
  @Transform(({ value }: { value: unknown }) => enunciado(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El enunciado no puede estar vacío' })
  @MaxLength(5000)
  enunciado?: string;

  @IsOptional()
  @IsBoolean({ message: 'esInvertida debe ser verdadero o falso' })
  esInvertida?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El orden debe ser un número entero' })
  @Min(1)
  @Max(9999)
  orden?: number;

  @IsOptional()
  @IsBoolean({ message: 'activa debe ser verdadero o falso' })
  activa?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension?: number;
}
