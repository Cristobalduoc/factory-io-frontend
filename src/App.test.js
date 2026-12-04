import { render, screen } from '@testing-library/react';
import App from './App';

test('renders store navigation and cart', () => {
  render(<App />);
  expect(screen.getAllByRole('link', { name: 'Tienda' })).toHaveLength(2);
  expect(screen.getAllByRole('link', { name: 'Blog' })).toHaveLength(2);
  expect(screen.getAllByRole('link', { name: 'Nosotros' })).toHaveLength(2);
  expect(screen.getByRole('link', { name: 'Preguntas frecuentes' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Carrito de compras' })).toBeInTheDocument();
});
