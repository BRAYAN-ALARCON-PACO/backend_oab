import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ActualizarUsuarioDto, CrearUsuarioDto } from '../../dto/usuario.dto';

export class CrearPsicologoDto extends CrearUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'La especialidad es obligatoria' })
  @MaxLength(150)
  especialidad!: string;
}

export class ActualizarPsicologoDto extends ActualizarUsuarioDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La especialidad no puede estar vacía' })
  @MaxLength(150)
  especialidad?: string;
}
