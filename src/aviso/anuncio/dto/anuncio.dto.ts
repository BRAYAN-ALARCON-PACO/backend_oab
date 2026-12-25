import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { rutaConPrefijoGlobal } from '../../../common/constants/api.constants';
import { IMAGENES_URL_PREFIX } from '../../../imagen/imagen.constants';

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const PATRON_URL_IMAGEN = new RegExp(`^${IMAGENES_URL_PREFIX}/[\\w.-]+$`);

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function normalizarHora(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  if (/^\d{2}:\d{2}$/.test(limpio)) {
    return `${limpio}:00`;
  }
  return limpio;
}

function urlImagenOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearAnuncioDto {
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(150)
  titulo: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @Matches(PATRON_HORA, {
    message: 'La hora debe tener formato HH:mm o HH:mm:ss',
  })
  hora: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(5000)
  descripcion: string;

  @Transform(({ value }: { value: unknown }) => urlImagenOpcional(value))
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString()
  @MaxLength(2048)
  @Matches(PATRON_URL_IMAGEN, {
    message: `La imagen debe ser una ruta bajo ${IMAGENES_URL_PREFIX}/ (suba el archivo con POST ${rutaConPrefijoGlobal('/imagen/anuncio')})`,
  })
  urlImagen?: string | null;

  @IsArray({ message: 'idsNivel debe ser un arreglo de identificadores' })
  @ArrayMinSize(1, { message: 'Debe indicar al menos un nivel' })
  @Type(() => Number)
  @IsInt({ each: true, message: 'Cada nivel debe ser un identificador entero' })
  @Min(1, { each: true })
  idsNivel: number[];
}

export class ActualizarAnuncioDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  fecha?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El título no puede estar vacío' })
  @MaxLength(150)
  titulo?: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @IsOptional()
  @Matches(PATRON_HORA, {
    message: 'La hora debe tener formato HH:mm o HH:mm:ss',
  })
  hora?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @MaxLength(5000)
  descripcion?: string;

  @Transform(({ value }: { value: unknown }) => urlImagenOpcional(value))
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString()
  @MaxLength(2048)
  @Matches(PATRON_URL_IMAGEN, {
    message: `La imagen debe ser una ruta bajo ${IMAGENES_URL_PREFIX}/`,
  })
  urlImagen?: string | null;

}
