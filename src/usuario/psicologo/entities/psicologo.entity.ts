import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Usuario } from '../../entities/usuario.entity';

@Entity('psicologo')
export class Psicologo {
  @PrimaryColumn({ name: 'id_usuario_psicologo', type: 'int' })
  idUsuarioPsicologo: number;

  @OneToOne(() => Usuario, (usuario) => usuario.psicologo, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_psicologo' })
  usuario: Usuario;

  @Column({ name: 'especialidad', length: 150 })
  especialidad: string;
}
