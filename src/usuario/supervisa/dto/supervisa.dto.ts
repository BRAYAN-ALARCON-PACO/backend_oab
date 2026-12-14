import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearSupervisaDto {
  @Type(() => Number)
  @IsInt({ message: 'El id del estudiante debe ser un número entero' })
  @IsPositive()
  idUsuarioEstudiante: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del tutor debe ser un número entero' })
  @IsPositive()
  idUsuarioTutor: number;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El parentesco es obligatorio' })
  @MaxLength(80)
  parentesco: string;

  @IsOptional()
  @IsBoolean({ message: 'esPrincipal debe ser verdadero o falso' })
  esPrincipal?: boolean;
}

export class ActualizarSupervisaDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El parentesco no puede estar vacío' })
  @MaxLength(80)
  parentesco?: string;

  @IsOptional()
  @IsBoolean({ message: 'esPrincipal debe ser verdadero o falso' })
  esPrincipal?: boolean;
}
