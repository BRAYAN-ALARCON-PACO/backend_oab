import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

function texto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function descripcionOpcional(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'string') return value;
  const limpio = value.trim();
  return limpio === '' ? null : limpio;
}

export class CrearTestDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El nombre del test es obligatorio' })
  @MaxLength(150)
  nombre: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsString()
  @IsNotEmpty({ message: 'El tipo es obligatorio' })
  @MaxLength(50)
  tipo: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion: string | null;
}

export class ActualizarTestDto {
  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre del test no puede estar vacio' })
  @MaxLength(150)
  nombre?: string;

  @Transform(({ value }: { value: unknown }) => texto(value))
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El tipo no puede estar vacío' })
  @MaxLength(50)
  tipo?: string;

  @Transform(({ value }: { value: unknown }) => descripcionOpcional(value))
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion?: string | null;
}