import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { PASSWORD_FUERTE } from '../../common/constants/auth.constants';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { CrearUsuarioDto } from '../../usuario/dto/usuario.dto';

export class RegisterDto extends CrearUsuarioDto {
  @IsEnum(NombreRol, {
    message: 'El tipo debe ser administrador, docente, estudiante o tutor',
  })
  tipo: NombreRol;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.ADMINISTRADOR)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'El cargo es obligatorio para un administrador' })
  @MaxLength(150)
  cargo?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsString()
  @MaxLength(500)
  descripcion?: string | null;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.DOCENTE)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio para un docente' })
  @MaxLength(150)
  titulo?: string;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.DOCENTE)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'La especialidad es obligatoria para un docente' })
  @MaxLength(150)
  especialidad?: string;

  @ValidateIf(
    (dto: RegisterDto) =>
      dto.tipo === NombreRol.ESTUDIANTE || dto.tipo === NombreRol.TUTOR,
  )
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria' })
  @MaxLength(255)
  direccion?: string;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.ESTUDIANTE)
  @IsDateString(
    {},
    { message: 'La fecha de nacimiento debe tener formato YYYY-MM-DD' },
  )
  fecNaci?: string;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.ESTUDIANTE)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(/^[0-9]{6,20}$/, {
    message: 'El RUDE debe contener entre 6 y 20 dígitos',
  })
  rude?: string;

  @ValidateIf((dto: RegisterDto) => dto.tipo === NombreRol.TUTOR)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(/^[0-9+\-\s]{6,20}$/, {
    message: 'El teléfono no tiene un formato válido',
  })
  telefono?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'string') return value;
    const limpio = value.trim();
    return limpio === '' ? null : limpio;
  })
  @IsString()
  @MaxLength(255)
  contactoAdicional?: string | null;
}

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'El username es obligatorio' })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;
}

export class RefreshDto {
  @IsString()
  @IsNotEmpty({ message: 'El refresh token es obligatorio' })
  refreshToken: string;
}

export class CambiarPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'La contraseña actual es obligatoria' })
  passwordActual: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres' })
  @Matches(PASSWORD_FUERTE, {
    message:
      'La contraseña debe contener mayúscula, minúscula, número y símbolo (@$!%*?&)',
  })
  passwordNueva: string;
}
