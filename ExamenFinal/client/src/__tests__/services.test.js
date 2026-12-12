import http from '../services/http';
import { eventosService } from '../services/eventosService';
import { participantesService } from '../services/participantesService';

jest.mock('../services/http', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

beforeEach(() => jest.clearAllMocks());

describe('eventosService', () => {
  test('listar envía los filtros como query params y devuelve los datos', async () => {
    http.get.mockResolvedValue({ data: [{ id: 1 }] });
    const r = await eventosService.listar({ q: 'react', tipo: 'Taller' });
    expect(http.get).toHaveBeenCalledWith('/eventos', { params: { q: 'react', tipo: 'Taller' } });
    expect(r).toEqual([{ id: 1 }]);
  });

  test('crear hace POST con el cuerpo', async () => {
    http.post.mockResolvedValue({ data: { id: 9 } });
    const r = await eventosService.crear({ titulo: 'X' });
    expect(http.post).toHaveBeenCalledWith('/eventos', { titulo: 'X' });
    expect(r.id).toBe(9);
  });

  test('actualizar hace PUT a /eventos/:id', async () => {
    http.put.mockResolvedValue({ data: { id: 3 } });
    await eventosService.actualizar(3, { titulo: 'Y' });
    expect(http.put).toHaveBeenCalledWith('/eventos/3', { titulo: 'Y' });
  });

  test('eliminar hace DELETE y resuelve true', async () => {
    http.delete.mockResolvedValue({ status: 204 });
    await expect(eventosService.eliminar(4)).resolves.toBe(true);
    expect(http.delete).toHaveBeenCalledWith('/eventos/4');
  });

  test('inscribir envía participanteId', async () => {
    http.post.mockResolvedValue({ data: { id: 2 } });
    await eventosService.inscribir(1, 2);
    expect(http.post).toHaveBeenCalledWith('/eventos/1/inscripciones', { participanteId: 2 });
  });

  test('cancelarInscripcion hace DELETE al recurso anidado', async () => {
    http.delete.mockResolvedValue({});
    await eventosService.cancelarInscripcion(1, 2);
    expect(http.delete).toHaveBeenCalledWith('/eventos/1/inscripciones/2');
  });

  test('propaga los errores del backend', async () => {
    http.get.mockRejectedValue(new Error('500'));
    await expect(eventosService.obtener(1)).rejects.toThrow('500');
  });
});

describe('participantesService', () => {
  test('listar y crear usan los endpoints correctos', async () => {
    http.get.mockResolvedValue({ data: [] });
    http.post.mockResolvedValue({ data: { id: 1 } });
    await participantesService.listar({ q: 'ana' });
    await participantesService.crear({ nombre: 'Ana' });
    expect(http.get).toHaveBeenCalledWith('/participantes', { params: { q: 'ana' } });
    expect(http.post).toHaveBeenCalledWith('/participantes', { nombre: 'Ana' });
  });
});
