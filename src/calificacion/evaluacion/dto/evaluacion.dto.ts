import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class CrearEvaluacionDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'La nota debe ser un número' })
  @Min(0, { message: 'La nota no puede ser negativa' })
  @Max(9999.99)
  nota: number;

  @Type(() => Number)
  @IsInt({ message: 'El id de inscripción debe ser un número entero' })
  @IsPositive()
  idInscripcion: number;

  @Type(() => Number)
  @IsInt({ message: 'El id de actividad debe ser un número entero' })
  @IsPositive()
  idActividad: number;
}

export class ActualizarEvaluacionDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'La nota debe ser un número' })
  @Min(0)
  @Max(9999.99)
  nota?: number;
}

export class EvaluacionLoteItemDto {
  @Type(() => Number)
  @IsInt({ message: 'El id de inscripción debe ser un número entero' })
  @IsPositive()
  idInscripcion: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'La nota debe ser un número' })
  @Min(0, { message: 'La nota no puede ser negativa' })
  @Max(9999.99)
  nota: number;
}

export class CrearEvaluacionLoteDto {
  @Type(() => Number)
  @IsInt({ message: 'El id de actividad debe ser un número entero' })
  @IsPositive()
  idActividad: number;

  @IsArray()
  @ArrayMinSize(1, { message: 'Debe enviar al menos una nota' })
  @ValidateNested({ each: true })
  @Type(() => EvaluacionLoteItemDto)
  items: EvaluacionLoteItemDto[];
}
