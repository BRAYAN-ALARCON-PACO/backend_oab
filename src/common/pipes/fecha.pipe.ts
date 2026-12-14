import { BadRequestException, PipeTransform } from '@nestjs/common';

export class FechaPipe implements PipeTransform<
  string | undefined,
  string | undefined
> {
  transform(value?: string): string | undefined {
    if (value === undefined || value === '') {
      return undefined;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new BadRequestException('La fecha debe tener formato YYYY-MM-DD');
    }
    return value;
  }
}
