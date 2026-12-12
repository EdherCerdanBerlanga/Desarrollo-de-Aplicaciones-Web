import { validateEvento, validateParticipante } from '../utils/validators';

const eventoValido = {
  titulo: 'Taller de React', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00', lugar: 'Lab 3', cupo: 30,
};

describe('validateEvento', () => {
  test('no devuelve errores con datos válidos', () => {
    expect(validateEvento(eventoValido)).toEqual({});
  });

  test('exige los campos obligatorios', () => {
    const e = validateEvento({});
    expect(Object.keys(e)).toEqual(expect.arrayContaining(['titulo', 'tipo', 'fecha', 'hora', 'lugar', 'cupo']));
  });

  test('rechaza títulos muy cortos', () => {
    expect(validateEvento({ ...eventoValido, titulo: 'ab' }).titulo).toMatch(/al menos 3/);
  });

  test.each([0, -5, 1.5, 1001, 'abc', ''])('rechaza el cupo %p', (cupo) => {
    expect(validateEvento({ ...eventoValido, cupo }).cupo).toBeDefined();
  });

  test('rechaza un tipo que no está en el catálogo', () => {
    expect(validateEvento({ ...eventoValido, tipo: 'Fiesta' }).tipo).toBeDefined();
  });
});

describe('validateParticipante', () => {
  const ok = { nombre: 'Ana Torres', email: 'ana@uni.edu.pe', tipo: 'Estudiante' };

  test('acepta datos válidos', () => {
    expect(validateParticipante(ok)).toEqual({});
  });

  test.each(['sin-arroba', 'a@b', '@uni.edu', 'a b@uni.edu'])('rechaza el correo %p', (email) => {
    expect(validateParticipante({ ...ok, email }).email).toBeDefined();
  });

  test('exige nombre y tipo', () => {
    const e = validateParticipante({ email: ok.email });
    expect(e.nombre).toBeDefined();
    expect(e.tipo).toBeDefined();
  });
});
