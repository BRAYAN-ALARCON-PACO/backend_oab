import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class CrearAsociaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension: number;

  @Type(() => Number)
  @IsInt({ message: 'La carrera debe ser un identificador entero' })
  @Min(1)
  idCarrera: number;

  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}

export class ClaveAsociaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension: number;

  @Type(() => Number)
  @IsInt({ message: 'La carrera debe ser un identificador entero' })
  @Min(1)
  idCarrera: number;
}

export class ActualizarAsociaDto {
  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}
