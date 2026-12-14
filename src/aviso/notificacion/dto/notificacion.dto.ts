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
import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearNotificacionDto {
  @IsEnum(TipoNotificacion, {
    message:
      'El tipo debe ser SISTEMA, ALERTA, ANUNCIO, CITACION, COMUNICADO, PERMISO, OBSERVACION, ASISTENCIA o CALIFICACION',
  })
  tipo: TipoNotificacion;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(200)
  titulo: string;

  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El mensaje es obligatorio' })
  @MaxLength(5000)
  mensaje: string;

  @Type(() => Number)
  @IsInt({ message: 'El usuario debe ser un identificador entero' })
  @Min(1)
  idUsuario: number;
}

export class ActualizarNotificacionDto {
  @IsOptional()
  @IsEnum(TipoNotificacion, {
    message:
      'El tipo debe ser SISTEMA, ALERTA, ANUNCIO, CITACION, COMUNICADO, PERMISO, OBSERVACION, ASISTENCIA o CALIFICACION',
  })
  tipo?: TipoNotificacion;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El título no puede estar vacío' })
  @MaxLength(200)
  titulo?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El mensaje no puede estar vacío' })
  @MaxLength(5000)
  mensaje?: string;
}
