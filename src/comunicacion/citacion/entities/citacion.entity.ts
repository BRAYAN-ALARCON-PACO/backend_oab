import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { Usuario } from '../../../usuario/entities/usuario.entity';
import { EstadoCitacion } from '../enums/estado-citacion.enum';

@Entity('citacion')
export class Citacion {
  @PrimaryGeneratedColumn({ name: 'id_citacion' })
  idCitacion: number;

  @Column({ name: 'objetivo', type: 'text' })
  objetivo: string;

  @Column({ name: 'motivo', type: 'text' })
  motivo: string;

  @Column({ name: 'fecha_emision', type: 'date' })
  fechaEmision: string;

  @Column({ name: 'fecha_cita', type: 'date' })
  fechaCita: string;

  @Column({
    name: 'estado',
    type: 'varchar',
    length: 12,
    default: EstadoCitacion.PROGRAMADA,
  })
  estado: EstadoCitacion;

  @Column({ name: 'id_inscripcion', type: 'int' })
  idInscripcion: number;

  @Column({ name: 'id_usuario_emisor', type: 'int' })
  idUsuarioEmisor: number;

  @ManyToOne(() => Inscripcion, (inscripcion) => inscripcion.citaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_inscripcion' })
  inscripcion: Inscripcion;

  @ManyToOne(() => Usuario, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_emisor' })
  emisor: Usuario;
}
