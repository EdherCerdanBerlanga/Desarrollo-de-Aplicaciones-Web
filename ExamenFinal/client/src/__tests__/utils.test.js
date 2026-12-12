import { formatFecha, formatCupo } from '../utils/format';
import { getErrorMessage } from '../utils/errors';

describe('formatFecha', () => {
  test('formatea una fecha ISO en español', () => {
    expect(formatFecha('2027-03-15')).toBe('15 de marzo de 2027');
    expect(formatFecha('2027-12-01')).toBe('1 de diciembre de 2027');
  });
  test('devuelve cadena vacía si la fecha es inválida', () => {
    expect(formatFecha('')).toBe('');
    expect(formatFecha('15/03/2027')).toBe('');
    expect(formatFecha(undefined)).toBe('');
  });
});

describe('formatCupo', () => {
  test('muestra inscritos sobre cupo', () => {
    expect(formatCupo(2, 30)).toBe('2/30 inscritos');
  });
});

describe('getErrorMessage', () => {
  test('usa el mensaje que envía la API', () => {
    expect(getErrorMessage({ response: { data: { message: 'Cupo lleno' } } })).toBe('Cupo lleno');
  });
  test('avisa cuando no hay conexión con el servidor', () => {
    expect(getErrorMessage({ request: {} })).toBe('No se pudo conectar con el servidor');
  });
  test('usa el mensaje del error o uno genérico', () => {
    expect(getErrorMessage(new Error('Falla'))).toBe('Falla');
    expect(getErrorMessage(undefined)).toBe('Ocurrió un error inesperado');
  });
});
