import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { AccionLog } from '../../common/enums/accion-log.enum';

export class ListarLogActividadQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 25;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  offset?: number = 0;

  @IsOptional()
  @IsEnum(AccionLog)
  accion?: AccionLog;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  idUsuario?: number;

  @IsOptional()
  @IsString()
  entidad?: string;

  @IsOptional()
  @IsDateString()
  fechaDesde?: string;

  @IsOptional()
  @IsDateString()
  fechaHasta?: string;
}
