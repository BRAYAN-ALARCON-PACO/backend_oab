import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function textoOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class ActualizarContactoTutorDto {
  @ValidateIf((dto: ActualizarContactoTutorDto) => dto.telefono !== undefined)
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @Matches(/^[0-9+\-\s]{6,20}$/, {
    message: 'El teléfono no tiene un formato válido',
  })
  telefono?: string;

  @ValidateIf((dto: ActualizarContactoTutorDto) => dto.direccion !== undefined)
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'La dirección no puede estar vacía' })
  @MaxLength(255)
  direccion?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => textoOpcional(value))
  @IsString()
  @MaxLength(255)
  contactoAdicional?: string | null;
}
