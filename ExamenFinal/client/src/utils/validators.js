import { TIPOS_EVENTO, TIPOS_PARTICIPANTE } from './constants';

const vacio = (v) => typeof v !== 'string' || v.trim() === '';

/** Devuelve un objeto { campo: mensaje }. Vacío si todo es válido. */
export function validateEvento(v = {}) {
  const e = {};
  if (vacio(v.titulo)) e.titulo = 'El título es obligatorio';
  else if (v.titulo.trim().length < 3) e.titulo = 'El título debe tener al menos 3 caracteres';
  if (!TIPOS_EVENTO.includes(v.tipo)) e.tipo = 'Seleccione un tipo de evento';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.fecha || '')) e.fecha = 'La fecha es obligatoria';
  if (!/^\d{2}:\d{2}$/.test(v.hora || '')) e.hora = 'La hora es obligatoria';
  if (vacio(v.lugar)) e.lugar = 'El lugar es obligatorio';
  const cupo = Number(v.cupo);
  if (v.cupo === '' || !Number.isInteger(cupo) || cupo < 1 || cupo > 1000) {
    e.cupo = 'El cupo debe ser un entero entre 1 y 1000';
  }
  return e;
}

export function validateParticipante(v = {}) {
  const e = {};
  if (vacio(v.nombre)) e.nombre = 'El nombre es obligatorio';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email || '')) e.email = 'Ingrese un correo válido';
  if (!TIPOS_PARTICIPANTE.includes(v.tipo)) e.tipo = 'Seleccione un tipo de participante';
  return e;
}
