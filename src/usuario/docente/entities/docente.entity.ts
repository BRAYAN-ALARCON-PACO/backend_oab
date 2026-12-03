import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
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
}
