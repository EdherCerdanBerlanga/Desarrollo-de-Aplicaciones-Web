import http from './http';

const data = (r) => r.data;

export const eventosService = {
  listar: (params = {}) => http.get('/eventos', { params }).then(data),
  obtener: (id) => http.get(`/eventos/${id}`).then(data),
  crear: (evento) => http.post('/eventos', evento).then(data),
  actualizar: (id, evento) => http.put(`/eventos/${id}`, evento).then(data),
  eliminar: (id) => http.delete(`/eventos/${id}`).then(() => true),

  listarInscritos: (id) => http.get(`/eventos/${id}/inscripciones`).then(data),
  inscribir: (id, participanteId) =>
    http.post(`/eventos/${id}/inscripciones`, { participanteId }).then(data),
  cancelarInscripcion: (id, participanteId) =>
    http.delete(`/eventos/${id}/inscripciones/${participanteId}`).then(() => true),
};
