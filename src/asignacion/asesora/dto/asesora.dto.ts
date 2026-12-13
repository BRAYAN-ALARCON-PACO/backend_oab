import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsPositive } from 'class-validator';

export class CrearAsesoraDto {
  @Type(() => Number)
  @IsInt({ message: 'El id del docente debe ser un número entero' })
  @IsPositive()
  idUsuarioDocente: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del grado debe ser un número entero' })
  @IsPositive()
  idGrado: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del paralelo debe ser un número entero' })
  @IsPositive()
  idParalelo: number;

  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;
}

export class ClaveAsesoraDto extends CrearAsesoraDto {}