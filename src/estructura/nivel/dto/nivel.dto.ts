import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { TurnoNivel } from '../enums/turno-nivel.enum';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearNivelDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre del nivel es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @IsEnum(TurnoNivel, {
    message: 'El turno debe ser mañana o tarde',
  })
  turno: TurnoNivel;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'La autoridad es obligatoria' })
  @MaxLength(150)
  autoridad: string;

  @Type(() => Number)
  @IsInt({
    message: 'El id del usuario administrador debe ser un número entero',
  })
  @IsPositive()
  idUsuarioAdministrador: number;
}

export class ActualizarNivelDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre del nivel no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsEnum(TurnoNivel, {
    message: 'El turno debe ser mañana o tarde',
  })
  turno?: TurnoNivel;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La autoridad no puede estar vacía' })
  @MaxLength(150)
  autoridad?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({
    message: 'El id del usuario administrador debe ser un número entero',
  })
  @IsPositive()
  idUsuarioAdministrador?: number;
}
