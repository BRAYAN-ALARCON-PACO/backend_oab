import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Asesora } from '../../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../../asignacion/dicta/entities/dicta.entity';
import { Usuario } from '../../entities/usuario.entity';

@Entity('docente')
export class Docente {
  @PrimaryColumn({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @OneToOne(() => Usuario, (usuario) => usuario.docente, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  usuario: Usuario;

  @Column({ name: 'titulo', length: 150 })
  titulo: string;

  @Column({ name: 'especialidad', length: 150 })
  especialidad: string;

  @OneToMany(() => Dicta, (dicta) => dicta.docente)
  dictas: Dicta[];

  @OneToMany(() => Asesora, (asesora) => asesora.docente)
  asesoras: Asesora[];
}
