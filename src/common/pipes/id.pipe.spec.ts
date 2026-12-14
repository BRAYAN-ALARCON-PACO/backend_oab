import { BadRequestException } from '@nestjs/common';
import { IdPipe } from './id.pipe';

describe('IdPipe', () => {
  it('acepta enteros positivos', () => {
    expect(IdPipe.transform('42')).toBe(42);
  });

  it('acepta números ya transformados por ValidationPipe', () => {
    expect(IdPipe.transform(42)).toBe(42);
  });

  it('rechaza cero y negativos', () => {
    expect(() => IdPipe.transform('0')).toThrow(BadRequestException);
    expect(() => IdPipe.transform('-1')).toThrow(BadRequestException);
    expect(() => IdPipe.transform(0)).toThrow(BadRequestException);
  });

  it('rechaza valores no enteros', () => {
    expect(() => IdPipe.transform('abc')).toThrow(BadRequestException);
    expect(() => IdPipe.transform(12.5)).toThrow(BadRequestException);
  });
});
