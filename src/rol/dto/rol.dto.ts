import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CrearRolDto {

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'El nombre del rol es obligatorio' })
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9_-]{3,50}$/, {
    message:
      'El nombre del rol debe tener entre 3 y 50 caracteres y solo letras, números, guion o guion bajo',
  })
  nombre: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser verdadero o falso' })
  activo: boolean;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion: string | null;
}

export class ActualizarRolDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9_-]{3,50}$/, {
    message:
      'El nombre del rol debe tener entre 3 y 50 caracteres y solo letras, números, guion o guion bajo',
  })
  nombre: string;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser verdadero o falso' })
  activo: boolean;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion: string | null;
}
