const express = require('express');
const cors = require('cors');
const { HttpError } = require('./store');

function createApp(store) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/salud', (_req, res) => res.json({ ok: true }));

  // ---- Eventos ----
  app.get('/api/eventos', (req, res) => res.json(store.listarEventos(req.query)));
  app.get('/api/eventos/:id', (req, res) => res.json(store.obtenerEvento(req.params.id)));
  app.post('/api/eventos', (req, res) => res.status(201).json(store.crearEvento(req.body)));
  app.put('/api/eventos/:id', (req, res) => res.json(store.actualizarEvento(req.params.id, req.body)));
  app.delete('/api/eventos/:id', (req, res) => {
    store.eliminarEvento(req.params.id);
    res.status(204).end();
  });

  // ---- Inscripciones ----
  app.get('/api/eventos/:id/inscripciones', (req, res) => res.json(store.listarInscritos(req.params.id)));
  app.post('/api/eventos/:id/inscripciones', (req, res) =>
    res.status(201).json(store.inscribir(req.params.id, req.body.participanteId))
  );
  app.delete('/api/eventos/:id/inscripciones/:participanteId', (req, res) => {
    store.cancelarInscripcion(req.params.id, req.params.participanteId);
    res.status(204).end();
  });

  // ---- Participantes ----
  app.get('/api/participantes', (req, res) => res.json(store.listarParticipantes(req.query)));
  app.get('/api/participantes/:id', (req, res) => res.json(store.obtenerParticipante(req.params.id)));
  app.get('/api/participantes/:id/eventos', (req, res) =>
    res.json(store.listarEventosDeParticipante(req.params.id))
  );
  app.post('/api/participantes', (req, res) => res.status(201).json(store.crearParticipante(req.body)));
  app.put('/api/participantes/:id', (req, res) =>
    res.json(store.actualizarParticipante(req.params.id, req.body))
  );
  app.delete('/api/participantes/:id', (req, res) => {
    store.eliminarParticipante(req.params.id);
    res.status(204).end();
  });

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Ruta no encontrada')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message, errors: err.errors });
    }
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'JSON inválido' });
    console.error(err);
    return res.status(500).json({ message: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { createApp };
