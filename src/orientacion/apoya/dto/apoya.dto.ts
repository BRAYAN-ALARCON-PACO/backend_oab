import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class CrearApoyaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión HEXACO debe ser un identificador entero' })
  @Min(1)
  idDimensionHexaco: number;

  @Type(() => Number)
  @IsInt({ message: 'La dimensión RIASEC debe ser un identificador entero' })
  @Min(1)
  idDimensionRiasec: number;

  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}

export class ClaveApoyaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión HEXACO debe ser un identificador entero' })
  @Min(1)
  idDimensionHexaco: number;

  @Type(() => Number)
  @IsInt({ message: 'La dimensión RIASEC debe ser un identificador entero' })
  @Min(1)
  idDimensionRiasec: number;
}

export class ActualizarApoyaDto {
  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}
