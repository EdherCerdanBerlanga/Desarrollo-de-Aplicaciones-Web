const TIPOS_EVENTO = ['Conferencia', 'Taller', 'Seminario'];
const TIPOS_PARTICIPANTE = ['Estudiante', 'Docente'];

const esTexto = (v) => typeof v === 'string' && v.trim().length > 0;

function validarEvento(v = {}) {
  const e = {};
  if (!esTexto(v.titulo)) e.titulo = 'El título es obligatorio';
  else if (v.titulo.trim().length < 3) e.titulo = 'El título debe tener al menos 3 caracteres';
  if (!TIPOS_EVENTO.includes(v.tipo)) e.tipo = 'Seleccione un tipo válido';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.fecha || '')) e.fecha = 'La fecha es obligatoria (AAAA-MM-DD)';
  if (!/^\d{2}:\d{2}$/.test(v.hora || '')) e.hora = 'La hora es obligatoria (HH:MM)';
  if (!esTexto(v.lugar)) e.lugar = 'El lugar es obligatorio';
  const cupo = Number(v.cupo);
  if (!Number.isInteger(cupo) || cupo < 1 || cupo > 1000) e.cupo = 'El cupo debe ser un entero entre 1 y 1000';
  return e;
}

function validarParticipante(v = {}) {
  const e = {};
  if (!esTexto(v.nombre)) e.nombre = 'El nombre es obligatorio';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email || '')) e.email = 'Ingrese un correo válido';
  if (!TIPOS_PARTICIPANTE.includes(v.tipo)) e.tipo = 'Seleccione un tipo válido';
  return e;
}

module.exports = { TIPOS_EVENTO, TIPOS_PARTICIPANTE, validarEvento, validarParticipante };
