import { patronILikeToken, tokensBusqueda } from './texto-busqueda.util';

describe('tokensBusqueda', () => {
  it('separa por espacios y quita puntuación', () => {
    expect(tokensBusqueda('Pérez, Ana')).toEqual(['perez', 'ana']);
    expect(tokensBusqueda('Ana Pérez')).toEqual(['ana', 'perez']);
    expect(tokensBusqueda('perez ana')).toEqual(['perez', 'ana']);
    expect(tokensBusqueda('PEREZ')).toEqual(['perez']);
  });

  it('limita a max tokens', () => {
    expect(tokensBusqueda('a b c d e', 4)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('devuelve vacío si solo puntuación', () => {
    expect(tokensBusqueda(' , . ')).toEqual([]);
  });
});

describe('patronILikeToken', () => {
  it('escapa comodines', () => {
    expect(patronILikeToken('100%')).toBe('%100\\%%');
  });
});
