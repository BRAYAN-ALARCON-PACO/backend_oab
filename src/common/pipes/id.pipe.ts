import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MENSAJE_ID_INVALIDO = 'El identificador debe ser un entero positivo';

@Injectable()
class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const parsed = Number.parseInt(value, 10);
    if (
      !Number.isFinite(parsed) ||
      !Number.isInteger(parsed) ||
      parsed <= 0 ||
      String(parsed) !== value.trim()
    ) {
      throw new BadRequestException(MENSAJE_ID_INVALIDO);
    }
    return parsed;
  }
}

export const IdPipe = new PositiveIntPipe();
