import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function textoOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearRespuestaDto {
  @Type(() => Number)
  @IsInt({ message: 'El valor debe ser un número entero' })
  @Min(1, { message: 'El valor debe ser al menos 1' })
  @Max(99, { message: 'El valor no puede superar 99' })
  valor: number;

  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @Transform(({ value }: { value: unknown }) => textoOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  texto: string | null;

  @Type(() => Number)
  @IsInt({ message: 'La pregunta debe ser un identificador entero' })
  @Min(1)
  idPregunta: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El estudiante debe ser un identificador entero' })
  @Min(1)
  idUsuarioEstudiante?: number;
}

export class ActualizarRespuestaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El valor debe ser un número entero' })
  @Min(1)
  @Max(99)
  valor?: number;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @Transform(({ value }: { value: unknown }) => textoOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  texto?: string | null;
}
