import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EventoDetallePage from '../pages/EventoDetallePage';
import { eventosService } from '../services/eventosService';
import { participantesService } from '../services/participantesService';

jest.mock('../services/eventosService', () => ({
  eventosService: {
    obtener: jest.fn(), listarInscritos: jest.fn(), inscribir: jest.fn(), cancelarInscripcion: jest.fn(),
  },
}));
jest.mock('../services/participantesService', () => ({
  participantesService: { listar: jest.fn() },
}));

const EVENTO = { id: 1, titulo: 'Taller de React', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00', lugar: 'Lab 3', cupo: 2, ponente: 'Ing. Quispe' };
const ANA = { id: 1, nombre: 'Ana Torres', email: 'ana@u.edu', tipo: 'Estudiante' };
const LUIS = { id: 2, nombre: 'Luis Rojas', email: 'luis@u.edu', tipo: 'Docente' };

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/eventos/1']}>
      <Routes><Route path="/eventos/:id" element={<EventoDetallePage />} /></Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  jest.clearAllMocks();
  eventosService.obtener.mockResolvedValue(EVENTO);
  eventosService.listarInscritos.mockResolvedValue([ANA]);
  participantesService.listar.mockResolvedValue([ANA, LUIS]);
});

test('muestra el detalle del evento y sus inscritos', async () => {
  renderPage();
  expect(await screen.findByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
  expect(eventosService.obtener).toHaveBeenCalledWith('1');
  expect(screen.getByText(/Ing. Quispe/)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Inscritos (1/2)' })).toBeInTheDocument();
  expect(screen.getByText('Ana Torres')).toBeInTheDocument();
});

test('inscribe a un participante y recarga la lista', async () => {
  eventosService.inscribir.mockResolvedValue(LUIS);
  renderPage();
  await screen.findByText('Taller de React');
  await userEvent.selectOptions(screen.getByLabelText('Participante'), '2');
  await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
  await waitFor(() => expect(eventosService.inscribir).toHaveBeenCalledWith('1', 2));
  await waitFor(() => expect(eventosService.listarInscritos).toHaveBeenCalledTimes(2));
});

test('muestra el error del backend si la inscripción falla', async () => {
  eventosService.inscribir.mockRejectedValue({ response: { data: { message: 'El participante ya está inscrito en este evento' } } });
  renderPage();
  await screen.findByText('Taller de React');
  await userEvent.selectOptions(screen.getByLabelText('Participante'), '2');
  await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('ya está inscrito');
});

test('cancela una inscripción existente', async () => {
  eventosService.cancelarInscripcion.mockResolvedValue(true);
  renderPage();
  await screen.findByText('Ana Torres');
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar inscripción de Ana Torres' }));
  await waitFor(() => expect(eventosService.cancelarInscripcion).toHaveBeenCalledWith('1', 1));
});
