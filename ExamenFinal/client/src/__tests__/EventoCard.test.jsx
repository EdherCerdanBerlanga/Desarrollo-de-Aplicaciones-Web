import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EventoCard from '../components/EventoCard';

const evento = {
  id: 7, titulo: 'Taller de React', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00',
  lugar: 'Laboratorio 3', cupo: 30, inscritos: 12,
};

const renderCard = (props = {}) =>
  render(<MemoryRouter><EventoCard evento={evento} onDelete={jest.fn()} {...props} /></MemoryRouter>);

test('muestra los datos principales del evento', () => {
  renderCard();
  expect(screen.getByRole('heading', { name: 'Taller de React' })).toBeInTheDocument();
  expect(screen.getByText(/22 de marzo de 2027/)).toBeInTheDocument();
  expect(screen.getByText('12/30 inscritos')).toBeInTheDocument();
});

test('enlaza al detalle y a la edición', () => {
  renderCard();
  expect(screen.getByRole('link', { name: 'Ver detalle' })).toHaveAttribute('href', '/eventos/7');
  expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute('href', '/eventos/7/editar');
});

test('avisa cuando el cupo está lleno', () => {
  renderCard({ evento: { ...evento, inscritos: 30 } });
  expect(screen.getByText('Cupo lleno')).toBeInTheDocument();
});

test('al pulsar Eliminar llama a onDelete con el evento', async () => {
  const onDelete = jest.fn();
  renderCard({ onDelete });
  await userEvent.click(screen.getByRole('button', { name: 'Eliminar Taller de React' }));
  expect(onDelete).toHaveBeenCalledWith(evento);
});
