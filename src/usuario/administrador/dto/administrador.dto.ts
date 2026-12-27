import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CargoAdministrador } from '../../../common/enums/cargo-administrador.enum';
import { ActualizarUsuarioDto, CrearUsuarioDto } from '../../dto/usuario.dto';

export class CrearAdministradorDto extends CrearUsuarioDto {
  @IsEnum(CargoAdministrador, {
    message: 'El cargo debe ser DIRECCION o SECRETARIA',
  })
  cargo!: CargoAdministrador;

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

  @IsInt({ message: 'idNivel debe ser un entero' })
  idNivel!: number;
}

export class ActualizarAdministradorDto extends ActualizarUsuarioDto {
  @IsOptional()
  @IsEnum(CargoAdministrador, {
    message: 'El cargo debe ser DIRECCION o SECRETARIA',
  })
  cargo?: CargoAdministrador;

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

  @IsOptional()
  @IsInt({ message: 'idNivel debe ser un entero' })
  idNivel?: number;
}
