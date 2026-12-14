import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearAlertaDto {
  @Type(() => Number)
  @IsInt({ message: 'El nivel debe ser un número entero' })
  @Min(1, { message: 'El nivel debe ser al menos 1' })
  @Max(4, { message: 'El nivel no puede superar 4' })
  nivel: number;

  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El motivo es obligatorio' })
  @MaxLength(2000)
  motivo: string;

  @Type(() => Number)
  @IsInt({ message: 'La inscripción debe ser un identificador entero' })
  @Min(1)
  idInscripcion: number;
}

export class ActualizarAlertaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El nivel debe ser un número entero' })
  @Min(1)
  @Max(4)
  nivel?: number;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El motivo no puede estar vacío' })
  @MaxLength(2000)
  motivo?: string;
}
