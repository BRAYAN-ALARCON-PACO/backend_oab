import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ESCALA_LIKERT_MAX,
  ESCALA_LIKERT_MIN,
} from '../utils/orientacion-calculo.util';

export class ItemRespuestaOrientacionDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  idPregunta: number;

  @Type(() => Number)
  @IsInt()
  @Min(ESCALA_LIKERT_MIN, {
    message: `El valor debe ser al menos ${ESCALA_LIKERT_MIN}`,
  })
  @Max(ESCALA_LIKERT_MAX, {
    message: `El valor no puede superar ${ESCALA_LIKERT_MAX}`,
  })
  valor: number;
}

export class GuardarRespuestasOrientacionDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemRespuestaOrientacionDto)
  items: ItemRespuestaOrientacionDto[];

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;
}
