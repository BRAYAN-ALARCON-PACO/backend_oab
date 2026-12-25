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
import { EstadoPermiso } from '../enums/estado-permiso.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function urlEvidencia(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim();
}

export class CrearPermisoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El motivo del permiso es obligatorio' })
  @MaxLength(5000)
  motivo: string;

  @Transform(({ value }: { value: unknown }) => urlEvidencia(value))
  @IsString()
  @IsNotEmpty({ message: 'La URL o ruta de evidencia es obligatoria' })
  @MaxLength(2048)
  urlEvidencia: string;

  @IsDateString(
    {},
    { message: 'La fecha de inicio debe tener formato YYYY-MM-DD' },
  )
  fechaInicio: string;

  @IsDateString(
    {},
    { message: 'La fecha de fin debe tener formato YYYY-MM-DD' },
  )
  fechaFin: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El tutor debe ser un identificador entero' })
  @Min(1)
  idUsuarioTutor?: number;
}

export class ActualizarPermisoDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El motivo no puede estar vacío' })
  @MaxLength(5000)
  motivo?: string;

  @Transform(({ value }: { value: unknown }) => urlEvidencia(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La URL o ruta de evidencia no puede estar vacía' })
  @MaxLength(2048)
  urlEvidencia?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de inicio debe tener formato YYYY-MM-DD' },
  )
  fechaInicio?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de fin debe tener formato YYYY-MM-DD' },
  )
  fechaFin?: string;

  @IsOptional()
  @IsEnum(EstadoPermiso, {
    message: 'El estado debe ser PENDIENTE, APROBADO o RECHAZADO',
  })
  estado?: EstadoPermiso;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  motivoRechazo?: string | null;
}
