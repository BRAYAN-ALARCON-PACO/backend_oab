import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';

import { AppModule } from '../../app.module';
import { Notificacion } from '../../aviso/notificacion/entities/notificacion.entity';
import { TipoNotificacion } from '../../aviso/notificacion/enums/tipo-notificacion.enum';
import { NotificacionService } from '../../aviso/notificacion/notificacion.service';
import { fechaCadenaHoyEnZonaLaPaz } from '../../common/utils/fecha-la-paz.util';
import { Usuario } from '../../usuario/entities/usuario.entity';

const PREFIJO_DEMO = '[DEMO]';
const OFFSETS_DIAS = [0, 0, 1, 2, 3, 6, 10];
const TIPOS = Object.values(TipoNotificacion);

function restarDiasLaPaz(dias: number): string {
  const hoy = fechaCadenaHoyEnZonaLaPaz();
  const [anio, mes, dia] = hoy.split('-').map((n) => Number(n));
  const fecha = new Date(Date.UTC(anio, mes - 1, dia, 12, 0, 0));
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  return fecha.toISOString().slice(0, 10);
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('notificaciones:demo no está permitido en producción.');
    process.exit(1);
  }

  const username = process.argv[2]?.trim();
  if (!username) {
    console.error('Uso: npm run notificaciones:demo -- <username>');
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const usuarioRepo = app.get<Repository<Usuario>>(
      getRepositoryToken(Usuario),
    );
    const notifRepo = app.get<Repository<Notificacion>>(
      getRepositoryToken(Notificacion),
    );
    const notificacionService = app.get(NotificacionService);

    const usuario = await usuarioRepo.findOne({ where: { username } });
    if (!usuario) {
      console.error(`Usuario no encontrado: ${username}`);
      process.exit(1);
    }

    const borradas = await notifRepo.delete({
      idUsuario: usuario.idUsuario,
      titulo: Like(`${PREFIJO_DEMO}%`),
    });
    console.log(
      `Demo anterior eliminada: ${borradas.affected ?? 0} fila(s) para ${username}`,
    );

    let creadas = 0;
    for (let i = 0; i < TIPOS.length; i++) {
      const tipo = TIPOS[i];
      const offset = OFFSETS_DIAS[i % OFFSETS_DIAS.length];
      const fecha = restarDiasLaPaz(offset);
      const esLeida = i % 2 === 1;

      await notificacionService.crear(usuario.idUsuario, {
        tipo,
        titulo: `${PREFIJO_DEMO} ${tipo} (${fecha})`,
        mensaje: `Notificación de prueba para el centro de notificaciones (${tipo}).`,
        idReferencia: 1000 + i,
        fecha,
        esLeida,
      });
      creadas += 1;
    }

    console.log(
      `Creadas ${creadas} notificaciones demo para ${username} (id=${usuario.idUsuario}).`,
    );
  } finally {
    await app.close();
  }
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
