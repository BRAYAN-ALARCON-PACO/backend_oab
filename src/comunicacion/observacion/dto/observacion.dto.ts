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
import { TipoObservacion } from '../enums/tipo-observacion.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearObservacionDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(5000)
  descripcion: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El motivo es obligatorio' })
  @MaxLength(2000)
  motivo: string;

  @IsEnum(TipoObservacion, {
    message: 'El tipo debe ser FELICITACION, LEVE o GRAVE',
  })
  tipo: TipoObservacion;

  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @Type(() => Number)
  @IsInt({ message: 'El estudiante debe ser un identificador entero' })
  @Min(1)
  idUsuarioEstudiante: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El docente debe ser un identificador entero' })
  @Min(1)
  idUsuarioDocente?: number;

  @Type(() => Number)
  @IsInt({ message: 'La materia debe ser un identificador entero' })
  @Min(1)
  idMateria: number;
}

export class ActualizarObservacionDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @MaxLength(5000)
  descripcion?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El motivo no puede estar vacío' })
  @MaxLength(2000)
  motivo?: string;

  @IsOptional()
  @IsEnum(TipoObservacion, {
    message: 'El tipo debe ser FELICITACION, LEVE o GRAVE',
  })
  tipo?: TipoObservacion;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La materia debe ser un identificador entero' })
  @Min(1)
  idMateria?: number;
}
