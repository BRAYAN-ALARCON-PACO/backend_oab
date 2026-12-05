import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Permiso } from '../../../comunicacion/permiso/entities/permiso.entity';
import { Usuario } from '../../entities/usuario.entity';

@Entity('administrador')
export class Administrador {
  @PrimaryColumn({ name: 'id_usuario_administrador', type: 'int' })
  idUsuarioAdministrador: number;

  @OneToOne(() => Usuario, (usuario) => usuario.administrador, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_administrador' })
  usuario: Usuario;

  @Column({ name: 'cargo', length: 150 })
  cargo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => Permiso, (permiso) => permiso.administrador)
  permisos: Permiso[];
}
