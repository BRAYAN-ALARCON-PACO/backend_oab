import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ActualizarUsuarioDto, CrearUsuarioDto } from '../../dto/usuario.dto';

export class CrearTutorDto extends CrearUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(/^[0-9+\-\s]{6,20}$/, {
    message: 'El teléfono no tiene un formato válido',
  })
  telefono!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria' })
  @MaxLength(255)
  direccion!: string;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  contactoAdicional?: string | null;
}

export class ActualizarTutorDto extends ActualizarUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\-\s]{6,20}$/, {
    message: 'El teléfono no tiene un formato válido',
  })
  telefono?: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La dirección no puede estar vacía' })
  @MaxLength(255)
  direccion?: string;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  contactoAdicional?: string | null;
}
