import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class CrearOtorgaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension: number;

  @Type(() => Number)
  @IsInt({ message: 'La materia debe ser un identificador entero' })
  @Min(1)
  idMateria: number;

  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}

export class ClaveOtorgaDto {
  @Type(() => Number)
  @IsInt({ message: 'La dimensión debe ser un identificador entero' })
  @Min(1)
  idDimension: number;

  @Type(() => Number)
  @IsInt({ message: 'La materia debe ser un identificador entero' })
  @Min(1)
  idMateria: number;
}

export class ActualizarOtorgaDto {
  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un número entero' })
  @Min(1, { message: 'El peso debe ser al menos 1' })
  @Max(100, { message: 'El peso no puede superar 100' })
  peso: number;
}
