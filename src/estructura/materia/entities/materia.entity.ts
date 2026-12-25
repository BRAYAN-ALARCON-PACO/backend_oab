import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Dicta } from '../../../asignacion/dicta/entities/dicta.entity';
import { Actividad } from '../../../calificacion/actividad/entities/actividad.entity';
import { Comunicado } from '../../../aviso/comunicado/entities/comunicado.entity';
import { Observacion } from '../../../comunicacion/observacion/entities/observacion.entity';
import { Otorga } from '../../../orientacion/otorga/entities/otorga.entity';

@Entity('materia')
export class Materia {
  @PrimaryGeneratedColumn({ name: 'id_materia' })
  idMateria: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'carga_horaria', type: 'smallint' })
  cargaHoraria: number;

  @Column({ name: 'activo', default: true })
  activo: boolean;

  @OneToMany(() => Dicta, (dicta) => dicta.materia)
  dictas: Dicta[];

  @OneToMany(() => Actividad, (actividad) => actividad.materia)
  actividades: Actividad[];

  @OneToMany(() => Observacion, (observacion) => observacion.materia)
  observaciones: Observacion[];

  @OneToMany(() => Comunicado, (comunicado) => comunicado.materia)
  comunicados: Comunicado[];

  @OneToMany(() => Otorga, (otorga) => otorga.materia)
  otorgas: Otorga[];
}
