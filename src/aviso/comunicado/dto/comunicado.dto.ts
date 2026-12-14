import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function normalizarHora(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  if (/^\d{2}:\d{2}$/.test(limpio)) {
    return `${limpio}:00`;
  }
  return limpio;
}

export class CrearComunicadoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(200)
  titulo: string;

  @IsDateString(
    {},
    { message: 'La fecha del evento debe tener formato YYYY-MM-DD' },
  )
  fechaEvento: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @Matches(PATRON_HORA, {
    message: 'La hora del evento debe tener formato HH:mm o HH:mm:ss',
  })
  horaEvento: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(5000)
  descripcion: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El docente debe ser un identificador entero' })
  @Min(1)
  idUsuarioDocente?: number;

  @Type(() => Number)
  @IsInt({ message: 'La materia debe ser un identificador entero' })
  @Min(1)
  idMateria: number;

  @Type(() => Number)
  @IsInt({ message: 'El grado debe ser un identificador entero' })
  @Min(1)
  idGrado: number;

  @Type(() => Number)
  @IsInt({ message: 'El paralelo debe ser un identificador entero' })
  @Min(1)
  idParalelo: number;
}

export class ActualizarComunicadoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El título no puede estar vacío' })
  @MaxLength(200)
  titulo?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha del evento debe tener formato YYYY-MM-DD' },
  )
  fechaEvento?: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @IsOptional()
  @Matches(PATRON_HORA, {
    message: 'La hora del evento debe tener formato HH:mm o HH:mm:ss',
  })
  horaEvento?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @MaxLength(5000)
  descripcion?: string;
}
