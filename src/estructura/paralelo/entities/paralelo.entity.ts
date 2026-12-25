import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { Asesora } from '../../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../../asignacion/dicta/entities/dicta.entity';
import { Actividad } from '../../../calificacion/actividad/entities/actividad.entity';
import { Comunicado } from '../../../aviso/comunicado/entities/comunicado.entity';
import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { Grado } from '../../grado/entities/grado.entity';

@Entity('paralelo')
export class Paralelo {
  @PrimaryColumn({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @PrimaryColumn({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @Column({ name: 'nombre', length: 50 })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'activo', default: true })
  activo: boolean;

  @ManyToOne(() => Grado, (grado) => grado.paralelos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_grado' })
  grado: Grado;

  @OneToMany(() => Dicta, (dicta) => dicta.paralelo)
  dictas: Dicta[];

  @OneToMany(() => Asesora, (asesora) => asesora.paralelo)
  asesoras: Asesora[];

  @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.paralelo)
  inscripciones: Inscripcion[];

  @OneToMany(() => Actividad, (actividad) => actividad.paralelo)
  actividades: Actividad[];

  @OneToMany(() => Comunicado, (comunicado) => comunicado.paralelo)
  comunicados: Comunicado[];
}
