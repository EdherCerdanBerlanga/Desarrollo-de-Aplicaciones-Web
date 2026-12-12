import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EventoFormPage from '../pages/EventoFormPage';
import { eventosService } from '../services/eventosService';

jest.mock('../services/eventosService', () => ({
  eventosService: { obtener: jest.fn(), crear: jest.fn(), actualizar: jest.fn() },
}));

const renderEn = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/eventos" element={<p>Lista de eventos</p>} />
        <Route path="/eventos/nuevo" element={<EventoFormPage />} />
        <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => jest.clearAllMocks());

test('crear: registra el evento y vuelve a la lista', async () => {
  eventosService.crear.mockResolvedValue({ id: 10 });
  const user = userEvent.setup();
  renderEn('/eventos/nuevo');
  await user.type(await screen.findByLabelText('Título'), 'Nuevo taller');
  await user.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
  await user.type(screen.getByLabelText('Fecha'), '2027-06-01');
  await user.type(screen.getByLabelText('Hora'), '09:00');
  await user.type(screen.getByLabelText('Lugar'), 'Aula 5');
  await user.type(screen.getByLabelText('Cupo'), '20');
  await user.click(screen.getByRole('button', { name: 'Registrar evento' }));
  await waitFor(() => expect(eventosService.crear).toHaveBeenCalledWith(expect.objectContaining({ titulo: 'Nuevo taller', cupo: 20 })));
  expect(await screen.findByText('Lista de eventos')).toBeInTheDocument();
});

test('editar: carga el evento y envía los cambios con PUT', async () => {
  eventosService.obtener.mockResolvedValue({
    id: 4, titulo: 'Original', tipo: 'Seminario', fecha: '2027-04-05', hora: '09:00', lugar: 'Sala B', cupo: 60,
  });
  eventosService.actualizar.mockResolvedValue({});
  const user = userEvent.setup();
  renderEn('/eventos/4/editar');
  const titulo = await screen.findByLabelText('Título');
  expect(titulo).toHaveValue('Original');
  await user.clear(titulo);
  await user.type(titulo, 'Modificado');
  await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
  await waitFor(() => expect(eventosService.actualizar).toHaveBeenCalledWith('4', expect.objectContaining({ titulo: 'Modificado' })));
});

test('muestra el error del servidor si guardar falla', async () => {
  eventosService.crear.mockRejectedValue({ response: { data: { message: 'Datos de evento inválidos' } } });
  const user = userEvent.setup();
  renderEn('/eventos/nuevo');
  await user.type(await screen.findByLabelText('Título'), 'Algo');
  await user.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
  await user.type(screen.getByLabelText('Fecha'), '2027-06-01');
  await user.type(screen.getByLabelText('Hora'), '09:00');
  await user.type(screen.getByLabelText('Lugar'), 'Aula');
  await user.type(screen.getByLabelText('Cupo'), '5');
  await user.click(screen.getByRole('button', { name: 'Registrar evento' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Datos de evento inválidos');
});
