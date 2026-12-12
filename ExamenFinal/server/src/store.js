const fs = require('fs');
const path = require('path');
const { validarEvento, validarParticipante } = require('./validators');

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const norm = (s = '') =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Capa de datos con persistencia opcional en un archivo JSON.
 * Sin filePath trabaja solo en memoria (útil para pruebas).
 */
function createStore({ filePath = null, seed = null } = {}) {
  let db;
  if (filePath && fs.existsSync(filePath)) {
    db = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } else {
    db = JSON.parse(JSON.stringify(seed || { eventos: [], participantes: [], inscripciones: [] }));
  }
  db.eventos ||= [];
  db.participantes ||= [];
  db.inscripciones ||= [];
  const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;

  const save = () => {
    if (!filePath) return;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
  };

  const conteo = (eventoId) => db.inscripciones.filter((i) => i.eventoId === eventoId).length;
  const conInscritos = (ev) => ({ ...ev, inscritos: conteo(ev.id) });

  const buscarEvento = (id) => {
    const ev = db.eventos.find((e) => e.id === Number(id));
    if (!ev) throw new HttpError(404, 'Evento no encontrado');
    return ev;
  };
  const buscarParticipante = (id) => {
    const p = db.participantes.find((x) => x.id === Number(id));
    if (!p) throw new HttpError(404, 'Participante no encontrado');
    return p;
  };

  const limpiarEvento = (d) => ({
    titulo: d.titulo.trim(),
    tipo: d.tipo,
    fecha: d.fecha,
    hora: d.hora,
    lugar: d.lugar.trim(),
    cupo: Number(d.cupo),
    ponente: (d.ponente || '').trim(),
    descripcion: (d.descripcion || '').trim(),
  });

  const limpiarParticipante = (d) => ({
    nombre: d.nombre.trim(),
    email: d.email.trim().toLowerCase(),
    tipo: d.tipo,
    facultad: (d.facultad || '').trim(),
  });

  return {
    // ---------- Eventos ----------
    listarEventos({ q, tipo } = {}) {
      let r = db.eventos;
      if (tipo) r = r.filter((e) => e.tipo === tipo);
      if (q) {
        const n = norm(q);
        r = r.filter((e) => [e.titulo, e.lugar, e.ponente, e.descripcion].some((c) => norm(c).includes(n)));
      }
      return [...r].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map(conInscritos);
    },
    obtenerEvento: (id) => conInscritos(buscarEvento(id)),
    crearEvento(data) {
      const errors = validarEvento(data);
      if (Object.keys(errors).length) throw new HttpError(400, 'Datos de evento inválidos', errors);
      const ev = { id: nextId(db.eventos), ...limpiarEvento(data) };
      db.eventos.push(ev);
      save();
      return conInscritos(ev);
    },
    actualizarEvento(id, data) {
      const ev = buscarEvento(id);
      const errors = validarEvento(data);
      if (Object.keys(errors).length) throw new HttpError(400, 'Datos de evento inválidos', errors);
      const nuevo = limpiarEvento(data);
      if (nuevo.cupo < conteo(ev.id)) {
        throw new HttpError(409, 'El cupo no puede ser menor que el número de inscritos actuales');
      }
      Object.assign(ev, nuevo);
      save();
      return conInscritos(ev);
    },
    eliminarEvento(id) {
      const ev = buscarEvento(id);
      db.eventos = db.eventos.filter((e) => e.id !== ev.id);
      db.inscripciones = db.inscripciones.filter((i) => i.eventoId !== ev.id);
      save();
    },

    // ---------- Participantes ----------
    listarParticipantes({ q, tipo } = {}) {
      let r = db.participantes;
      if (tipo) r = r.filter((p) => p.tipo === tipo);
      if (q) {
        const n = norm(q);
        r = r.filter((p) => [p.nombre, p.email, p.facultad].some((c) => norm(c).includes(n)));
      }
      return [...r].sort((a, b) => a.nombre.localeCompare(b.nombre));
    },
    obtenerParticipante: (id) => buscarParticipante(id),
    crearParticipante(data) {
      const errors = validarParticipante(data);
      if (Object.keys(errors).length) throw new HttpError(400, 'Datos de participante inválidos', errors);
      const limpio = limpiarParticipante(data);
      if (db.participantes.some((p) => p.email === limpio.email)) {
        throw new HttpError(409, 'Ya existe un participante con ese correo');
      }
      const p = { id: nextId(db.participantes), ...limpio };
      db.participantes.push(p);
      save();
      return p;
    },
    actualizarParticipante(id, data) {
      const p = buscarParticipante(id);
      const errors = validarParticipante(data);
      if (Object.keys(errors).length) throw new HttpError(400, 'Datos de participante inválidos', errors);
      const limpio = limpiarParticipante(data);
      if (db.participantes.some((x) => x.email === limpio.email && x.id !== p.id)) {
        throw new HttpError(409, 'Ya existe un participante con ese correo');
      }
      Object.assign(p, limpio);
      save();
      return p;
    },
    eliminarParticipante(id) {
      const p = buscarParticipante(id);
      db.participantes = db.participantes.filter((x) => x.id !== p.id);
      db.inscripciones = db.inscripciones.filter((i) => i.participanteId !== p.id);
      save();
    },

    // ---------- Inscripciones ----------
    listarInscritos(eventoId) {
      const ev = buscarEvento(eventoId);
      return db.inscripciones
        .filter((i) => i.eventoId === ev.id)
        .map((i) => ({ ...db.participantes.find((p) => p.id === i.participanteId), fechaInscripcion: i.fecha }));
    },
    inscribir(eventoId, participanteId) {
      const ev = buscarEvento(eventoId);
      if (participanteId === undefined || participanteId === null || participanteId === '') {
        throw new HttpError(400, 'Debe indicar el participante');
      }
      const p = buscarParticipante(participanteId);
      if (db.inscripciones.some((i) => i.eventoId === ev.id && i.participanteId === p.id)) {
        throw new HttpError(409, 'El participante ya está inscrito en este evento');
      }
      if (conteo(ev.id) >= ev.cupo) throw new HttpError(409, 'El evento no tiene cupos disponibles');
      const ins = { eventoId: ev.id, participanteId: p.id, fecha: new Date().toISOString() };
      db.inscripciones.push(ins);
      save();
      return { ...p, fechaInscripcion: ins.fecha };
    },
    cancelarInscripcion(eventoId, participanteId) {
      const ev = buscarEvento(eventoId);
      const antes = db.inscripciones.length;
      db.inscripciones = db.inscripciones.filter(
        (i) => !(i.eventoId === ev.id && i.participanteId === Number(participanteId))
      );
      if (db.inscripciones.length === antes) throw new HttpError(404, 'La inscripción no existe');
      save();
    },
    listarEventosDeParticipante(participanteId) {
      const p = buscarParticipante(participanteId);
      return db.inscripciones
        .filter((i) => i.participanteId === p.id)
        .map((i) => conInscritos(db.eventos.find((e) => e.id === i.eventoId)));
    },
  };
}

module.exports = { createStore, HttpError };
