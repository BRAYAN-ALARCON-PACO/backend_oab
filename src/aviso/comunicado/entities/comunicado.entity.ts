import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../../usuario/docente/entities/docente.entity';

@Entity('comunicado')
export class Comunicado {
  @PrimaryGeneratedColumn({ name: 'id_comunicado' })
  idComunicado: number;

  @Column({ name: 'titulo', length: 200 })
  titulo: string;

  @Column({ name: 'fecha_evento', type: 'date' })
  fechaEvento: string;

  @Column({ name: 'hora_evento', type: 'time' })
  horaEvento: string;

  @Column({ name: 'descripcion', type: 'text' })
  descripcion: string;

  @Column({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @Column({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @Column({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @Column({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @ManyToOne(() => Docente, (docente) => docente.comunicados, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;

  @ManyToOne(() => Materia, (materia) => materia.comunicados, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;

  @ManyToOne(() => Paralelo, (paralelo) => paralelo.comunicados, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn([
    { name: 'id_grado', referencedColumnName: 'idGrado' },
    { name: 'id_paralelo', referencedColumnName: 'idParalelo' },
  ])
  paralelo: Paralelo;
}
