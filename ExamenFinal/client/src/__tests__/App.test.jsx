import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

jest.mock('../services/eventosService', () => ({ eventosService: {} }));
jest.mock('../services/participantesService', () => ({ participantesService: {} }));

test('muestra la navegación principal', () => {
  render(<MemoryRouter initialEntries={['/ruta-que-no-existe']}><App /></MemoryRouter>);
  const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
  expect(nav).toHaveTextContent('Eventos');
  expect(nav).toHaveTextContent('Participantes');
});

test('una ruta desconocida muestra la página 404', () => {
  render(<MemoryRouter initialEntries={['/ruta-que-no-existe']}><App /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
});
