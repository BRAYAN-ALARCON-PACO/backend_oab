import {
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { Dia } from '../../dia/entities/dia.entity';

@Entity('dicta')
export class Dicta {
  @PrimaryColumn({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @PrimaryColumn({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @PrimaryColumn({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @PrimaryColumn({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @PrimaryColumn({ name: 'id_dia', type: 'int' })
  idDia: number;

  @PrimaryColumn({ name: 'fecha', type: 'date' })
  fecha: string;

  @PrimaryColumn({ name: 'hora_ini', type: 'time' })
  horaIni: string;

  @PrimaryColumn({ name: 'hora_fin', type: 'time' })
  horaFin: string;

  @ManyToOne(() => Paralelo, (paralelo) => paralelo.dictas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn([
    { name: 'id_grado', referencedColumnName: 'idGrado' },
    { name: 'id_paralelo', referencedColumnName: 'idParalelo' },
  ])
  paralelo: Paralelo;

  @ManyToOne(() => Docente, (docente) => docente.dictas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;

  @ManyToOne(() => Materia, (materia) => materia.dictas, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;

  @ManyToOne(() => Dia, (dia) => dia.dictas, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_dia' })
  dia: Dia;
}