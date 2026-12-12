import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EventosPage from '../pages/EventosPage';
import { eventosService } from '../services/eventosService';

jest.mock('../services/eventosService', () => ({
  eventosService: { listar: jest.fn(), eliminar: jest.fn() },
}));

const EVENTOS = [
  { id: 1, titulo: 'Conferencia de IA', tipo: 'Conferencia', fecha: '2027-03-15', hora: '10:00', lugar: 'Auditorio', cupo: 100, inscritos: 3 },
  { id: 2, titulo: 'Taller de React', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00', lugar: 'Lab 3', cupo: 30, inscritos: 30 },
];

const renderPage = () => render(<MemoryRouter><EventosPage /></MemoryRouter>);

beforeEach(() => {
  jest.clearAllMocks();
  eventosService.listar.mockResolvedValue(EVENTOS);
  eventosService.eliminar.mockResolvedValue(true);
});

test('muestra el indicador de carga y luego la lista de eventos', async () => {
  renderPage();
  expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  expect(await screen.findByText('Conferencia de IA')).toBeInTheDocument();
  expect(screen.getByText('Taller de React')).toBeInTheDocument();
  expect(screen.getByText('Cupo lleno')).toBeInTheDocument();
});

test('muestra un mensaje cuando no hay resultados', async () => {
  eventosService.listar.mockResolvedValue([]);
  renderPage();
  expect(await screen.findByText('No se encontraron eventos.')).toBeInTheDocument();
});

test('muestra el error de la API y permite reintentar', async () => {
  eventosService.listar.mockRejectedValueOnce({ response: { data: { message: 'Servidor caído' } } });
  renderPage();
  expect(await screen.findByRole('alert')).toHaveTextContent('Servidor caído');
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Conferencia de IA')).toBeInTheDocument();
});

test('buscar vuelve a consultar la API con el texto (con debounce)', async () => {
  renderPage();
  await screen.findByText('Conferencia de IA');
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), 'taller');
  await waitFor(() =>
    expect(eventosService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'taller' }))
  );
});

test('filtrar por tipo consulta la API con ese tipo', async () => {
  renderPage();
  await screen.findByText('Conferencia de IA');
  await userEvent.selectOptions(screen.getByLabelText('Filtrar por tipo'), 'Taller');
  await waitFor(() =>
    expect(eventosService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ tipo: 'Taller' }))
  );
});

test('eliminar pide confirmación y luego llama a la API', async () => {
  renderPage();
  await screen.findByText('Conferencia de IA');
  await userEvent.click(screen.getByRole('button', { name: 'Eliminar Conferencia de IA' }));
  const dialogo = screen.getByRole('dialog');
  expect(within(dialogo).getByText(/¿Desea eliminar "Conferencia de IA"\?/)).toBeInTheDocument();
  await userEvent.click(within(dialogo).getByRole('button', { name: 'Sí, eliminar' }));
  await waitFor(() => expect(eventosService.eliminar).toHaveBeenCalledWith(1));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(eventosService.listar).toHaveBeenCalledTimes(2); // recarga la lista
});

test('cancelar la confirmación no elimina nada', async () => {
  renderPage();
  await screen.findByText('Conferencia de IA');
  await userEvent.click(screen.getByRole('button', { name: 'Eliminar Conferencia de IA' }));
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  expect(eventosService.eliminar).not.toHaveBeenCalled();
});
