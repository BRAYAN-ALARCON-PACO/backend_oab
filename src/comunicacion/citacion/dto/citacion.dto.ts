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
import { EstadoCitacion } from '../enums/estado-citacion.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearCitacionDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El objetivo es obligatorio' })
  @MaxLength(2000)
  objetivo: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El motivo es obligatorio' })
  @MaxLength(2000)
  motivo: string;

  @IsDateString(
    {},
    { message: 'La fecha de emisión debe tener formato YYYY-MM-DD' },
  )
  fechaEmision: string;

  @IsDateString(
    {},
    { message: 'La fecha de la cita debe tener formato YYYY-MM-DD' },
  )
  fechaCita: string;

  @IsOptional()
  @IsEnum(EstadoCitacion, {
    message:
      'El estado debe ser PROGRAMADA, ASISTIO, NO_ASISTIO o CANCELADO',
  })
  estado?: EstadoCitacion;

  @Type(() => Number)
  @IsInt({ message: 'La inscripción debe ser un identificador entero' })
  @Min(1)
  idInscripcion: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El docente debe ser un identificador entero' })
  @Min(1)
  idUsuarioDocente?: number;
}

export class ActualizarCitacionDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El objetivo no puede estar vacío' })
  @MaxLength(2000)
  objetivo?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El motivo no puede estar vacío' })
  @MaxLength(2000)
  motivo?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de emisión debe tener formato YYYY-MM-DD' },
  )
  fechaEmision?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de la cita debe tener formato YYYY-MM-DD' },
  )
  fechaCita?: string;

  @IsOptional()
  @IsEnum(EstadoCitacion, {
    message:
      'El estado debe ser PROGRAMADA, ASISTIO, NO_ASISTIO o CANCELADO',
  })
  estado?: EstadoCitacion;
}