import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MENSAJE_ID_INVALIDO = 'El identificador debe ser un entero positivo';

@Injectable()
class PositiveIntPipe implements PipeTransform<unknown, number> {
  transform(value: unknown): number {
    if (typeof value !== 'string' && typeof value !== 'number') {
      throw new BadRequestException(MENSAJE_ID_INVALIDO);
    }
    const raw = typeof value === 'string' ? value.trim() : String(value);
    const parsed = Number.parseInt(raw, 10);
    if (
      !Number.isFinite(parsed) ||
      !Number.isInteger(parsed) ||
      parsed <= 0 ||
      String(parsed) !== raw
    ) {
      throw new BadRequestException(MENSAJE_ID_INVALIDO);
    }
    return parsed;
  }
}

export const IdPipe = new PositiveIntPipe();
