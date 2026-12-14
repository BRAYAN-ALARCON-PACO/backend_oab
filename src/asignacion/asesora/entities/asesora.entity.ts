import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../../usuario/docente/entities/docente.entity';

@Entity('asesora')
export class Asesora {
  @PrimaryColumn({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @PrimaryColumn({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @PrimaryColumn({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @PrimaryColumn({ name: 'fecha', type: 'date' })
  fecha: string;

  @ManyToOne(() => Docente, (docente) => docente.asesoras, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;

  @ManyToOne(() => Paralelo, (paralelo) => paralelo.asesoras, {
    onDelete: 'CASCADE',
  })
  @JoinColumn([
    { name: 'id_grado', referencedColumnName: 'idGrado' },
    { name: 'id_paralelo', referencedColumnName: 'idParalelo' },
  ])
  paralelo: Paralelo;
}
