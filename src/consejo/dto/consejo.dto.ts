import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';

export class GenerarConsejoDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  idTrimestre: number;

  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  gestion: number;
}

export class ActualizarConsejoReporteDto {
  @IsOptional()
  @IsBoolean()
  visibleDocentes?: boolean;
}
