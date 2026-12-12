const test = require('node:test');
const assert = require('node:assert/strict');
const { createStore, HttpError } = require('../src/store');

const evento = (o = {}) => ({
  titulo: 'Taller de Git', tipo: 'Taller', fecha: '2027-05-10', hora: '10:00',
  lugar: 'Aula 101', cupo: 2, ...o,
});
const persona = (o = {}) => ({ nombre: 'Ana', email: 'ana@uni.edu', tipo: 'Estudiante', ...o });
const lanza = (fn, status) =>
  assert.throws(fn, (e) => e instanceof HttpError && e.status === status);

test('crea y lista eventos con conteo de inscritos', () => {
  const s = createStore();
  const e = s.crearEvento(evento());
  assert.equal(e.id, 1);
  assert.equal(e.inscritos, 0);
  assert.equal(s.listarEventos().length, 1);
});

test('rechaza evento inválido con 400 y detalle de errores', () => {
  const s = createStore();
  try { s.crearEvento(evento({ titulo: '', cupo: 0 })); assert.fail('debió lanzar'); }
  catch (e) { assert.equal(e.status, 400); assert.ok(e.errors.titulo); assert.ok(e.errors.cupo); }
});

test('busca sin distinguir tildes ni mayúsculas y filtra por tipo', () => {
  const s = createStore();
  s.crearEvento(evento({ titulo: 'Conferencia de Educación', tipo: 'Conferencia' }));
  s.crearEvento(evento());
  assert.equal(s.listarEventos({ q: 'EDUCACION' }).length, 1);
  assert.equal(s.listarEventos({ tipo: 'Taller' }).length, 1);
});

test('actualiza y elimina eventos; 404 si no existe', () => {
  const s = createStore();
  const e = s.crearEvento(evento());
  assert.equal(s.actualizarEvento(e.id, evento({ titulo: 'Nuevo título' })).titulo, 'Nuevo título');
  s.eliminarEvento(e.id);
  lanza(() => s.obtenerEvento(e.id), 404);
});

test('impide registrar dos participantes con el mismo correo', () => {
  const s = createStore();
  s.crearParticipante(persona());
  lanza(() => s.crearParticipante(persona({ email: 'ANA@uni.edu' })), 409);
});

test('inscribe, evita duplicados y respeta el cupo', () => {
  const s = createStore();
  const e = s.crearEvento(evento({ cupo: 2 }));
  const [a, b, c] = ['a', 'b', 'c'].map((x) => s.crearParticipante(persona({ nombre: x, email: `${x}@u.edu` })));
  s.inscribir(e.id, a.id);
  lanza(() => s.inscribir(e.id, a.id), 409);
  s.inscribir(e.id, b.id);
  lanza(() => s.inscribir(e.id, c.id), 409);
  assert.equal(s.listarInscritos(e.id).length, 2);
  assert.equal(s.obtenerEvento(e.id).inscritos, 2);
});

test('cancelar inscripción libera cupo', () => {
  const s = createStore();
  const e = s.crearEvento(evento({ cupo: 1 }));
  const a = s.crearParticipante(persona());
  s.inscribir(e.id, a.id);
  s.cancelarInscripcion(e.id, a.id);
  assert.equal(s.obtenerEvento(e.id).inscritos, 0);
  lanza(() => s.cancelarInscripcion(e.id, a.id), 404);
});

test('no permite bajar el cupo por debajo de los inscritos', () => {
  const s = createStore();
  const e = s.crearEvento(evento({ cupo: 5 }));
  ['a', 'b'].forEach((x) => s.inscribir(e.id, s.crearParticipante(persona({ nombre: x, email: `${x}@u.edu` })).id));
  lanza(() => s.actualizarEvento(e.id, evento({ cupo: 1 })), 409);
});

test('eliminar evento o participante limpia sus inscripciones', () => {
  const s = createStore();
  const e = s.crearEvento(evento());
  const a = s.crearParticipante(persona());
  s.inscribir(e.id, a.id);
  s.eliminarParticipante(a.id);
  assert.equal(s.obtenerEvento(e.id).inscritos, 0);
});
