import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Usuario } from '../../entities/usuario.entity';
import { Permiso } from '../../../comunicacion/permiso/entities/permiso.entity';
import { Supervisa } from '../../supervisa/entities/supervisa.entity';

@Entity('tutor')
export class Tutor {
  @PrimaryColumn({ name: 'id_usuario_tutor', type: 'int' })
  idUsuarioTutor: number;

  @OneToOne(() => Usuario, (usuario) => usuario.tutor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_usuario_tutor' })
  usuario: Usuario;

  @Column({ name: 'telefono', length: 30 })
  telefono: string;

  @Column({ name: 'direccion', length: 255 })
  direccion: string;

  @Column({
    name: 'contacto_adicional',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  contactoAdicional: string | null;

  @OneToMany(() => Supervisa, (supervisa) => supervisa.tutor)
  supervisas: Supervisa[];

  @OneToMany(() => Permiso, (permiso) => permiso.tutor)
  permisos: Permiso[];
}
