import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ActualizarUsuarioDto, CrearUsuarioDto } from '../../dto/usuario.dto';

export class CrearAdministradorDto extends CrearUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'El cargo es obligatorio' })
  @MaxLength(150)
  cargo!: string;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string | null;
}

export class ActualizarAdministradorDto extends ActualizarUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El cargo no puede estar vacío' })
  @MaxLength(150)
  cargo?: string;

  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string | null;
}
