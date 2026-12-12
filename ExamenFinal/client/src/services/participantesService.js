import http from './http';

const data = (r) => r.data;

export const participantesService = {
  listar: (params = {}) => http.get('/participantes', { params }).then(data),
  obtener: (id) => http.get(`/participantes/${id}`).then(data),
  crear: (p) => http.post('/participantes', p).then(data),
  actualizar: (id, p) => http.put(`/participantes/${id}`, p).then(data),
  eliminar: (id) => http.delete(`/participantes/${id}`).then(() => true),
  listarEventos: (id) => http.get(`/participantes/${id}/eventos`).then(data),
};
