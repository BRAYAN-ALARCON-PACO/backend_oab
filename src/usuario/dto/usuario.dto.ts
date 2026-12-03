import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  CI_VALIDO,
  PASSWORD_FUERTE,
  USERNAME_VALIDO,
} from '../../common/constants/auth.constants';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function textoOpcional(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value !== 'string') {
    return value;
  }
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearUsuarioDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100)
  nombre!: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El apellido paterno es obligatorio' })
  @MaxLength(100)
  paterno!: string;

  @Transform(({ value }: { value: unknown }) => textoOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(100)
  materno?: string | null;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @Matches(USERNAME_VALIDO, {
    message:
      'El username debe tener entre 4 y 50 caracteres y solo puede incluir letras, números, punto o guion bajo',
  })
  username!: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres' })
  @Matches(PASSWORD_FUERTE, {
    message:
      'La contraseña debe contener mayúscula, minúscula, número y símbolo (@$!%*?&)',
  })
  password!: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @Matches(CI_VALIDO, { message: 'El CI no tiene un formato válido' })
  ci!: string;
}

export class ActualizarUsuarioDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El apellido paterno no puede estar vacío' })
  @MaxLength(100)
  paterno?: string;

  @Transform(({ value }: { value: unknown }) => textoOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(100)
  materno?: string | null;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @Matches(USERNAME_VALIDO, {
    message:
      'El username debe tener entre 4 y 50 caracteres y solo puede incluir letras, números, punto o guion bajo',
  })
  username?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @Matches(CI_VALIDO, { message: 'El CI no tiene un formato válido' })
  ci?: string;
}
