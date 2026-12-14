import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function observacionOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearTrimestreDto {
  @IsDateString(
    {},
    { message: 'La fecha de inicio debe tener formato YYYY-MM-DD' },
  )
  fechaIni: string;

  @IsDateString(
    {},
    { message: 'La fecha de fin debe tener formato YYYY-MM-DD' },
  )
  fechaFin: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

  @Transform(({ value }: { value: unknown }) => observacionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  observacion: string | null;

  @Type(() => Number)
  @IsInt({ message: 'El número del trimestre debe ser un entero' })
  @Min(1, { message: 'El número del trimestre debe ser al menos 1' })
  @Max(4, { message: 'El número del trimestre no puede ser mayor que 4' })
  numero: number;
}

export class ActualizarTrimestreDto {
  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de inicio debe tener formato YYYY-MM-DD' },
  )
  fechaIni?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha de fin debe tener formato YYYY-MM-DD' },
  )
  fechaFin?: string;

  @IsOptional()
  @IsBoolean({ message: 'El estado debe ser verdadero o falso' })
  estado?: boolean;

  @Transform(({ value }: { value: unknown }) => observacionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  observacion?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El número del trimestre debe ser un entero' })
  @Min(1)
  @Max(4)
  numero?: number;
}
