import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { InformeVocacional } from '../../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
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

  @OneToMany(() => InformeVocacional, (informe) => informe.psicologo)
  informesVocacionales: InformeVocacional[];
}
