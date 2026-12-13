import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { EstadoInformeVocacional } from '../enums/estado-informe-vocacional.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function urlPdfOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearInformeVocacionalDto {
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'Los resultados son obligatorios' })
  @MaxLength(50000)
  resultados: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El contenido es obligatorio' })
  @MaxLength(50000)
  contenido: string;

  @Transform(({ value }: { value: unknown }) => urlPdfOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  urlPdf?: string | null;

  @Type(() => Number)
  @IsInt({ message: 'El estudiante debe ser un identificador entero' })
  @Min(1)
  idUsuarioEstudiante: number;
}

export class ActualizarInformeVocacionalDto {
  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Los resultados no pueden estar vacíos' })
  @MaxLength(50000)
  resultados?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El contenido no puede estar vacío' })
  @MaxLength(50000)
  contenido?: string;

  @Transform(({ value }: { value: unknown }) => urlPdfOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  urlPdf?: string | null;

  @IsOptional()
  @IsEnum(EstadoInformeVocacional, {
    message: 'El estado debe ser EN_REVISION, APROBADO o RECHAZADO',
  })
  estado?: EstadoInformeVocacional;
}