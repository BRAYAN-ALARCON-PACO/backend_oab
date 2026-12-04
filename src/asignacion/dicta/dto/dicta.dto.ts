import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsPositive,
  Matches,
} from 'class-validator';

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

function normalizarHora(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  if (/^\d{2}:\d{2}$/.test(limpio)) {
    return `${limpio}:00`;
  }
  return limpio;
}

export class CrearDictaDto {
  @Type(() => Number)
  @IsInt({ message: 'El id del grado debe ser un número entero' })
  @IsPositive()
  idGrado: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del paralelo debe ser un número entero' })
  @IsPositive()
  idParalelo: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del docente debe ser un número entero' })
  @IsPositive()
  idUsuarioDocente: number;

  @Type(() => Number)
  @IsInt({ message: 'El id de la materia debe ser un número entero' })
  @IsPositive()
  idMateria: number;

  @Type(() => Number)
  @IsInt({ message: 'El id del día debe ser un número entero' })
  @IsPositive()
  idDia: number;

  @IsDateString(
    {},
    { message: 'La fecha debe tener formato YYYY-MM-DD' },
  )
  fecha: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @Matches(PATRON_HORA, {
    message: 'La hora de inicio debe tener formato HH:mm o HH:mm:ss',
  })
  horaIni: string;

  @Transform(({ value }: { value: unknown }) => normalizarHora(value))
  @Matches(PATRON_HORA, {
    message: 'La hora de fin debe tener formato HH:mm o HH:mm:ss',
  })
  horaFin: string;
}

export class ClaveDictaDto extends CrearDictaDto {}