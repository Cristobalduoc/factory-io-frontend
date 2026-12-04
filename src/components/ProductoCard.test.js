import { fireEvent, render, screen, within } from '@testing-library/react';
import ProductoCard from './ProductoCard';

const producto = {
  id: 1,
  nombre: 'GeForce RTX demo',
  descripcion: 'Tarjeta de video',
  precio: 599990,
  stock: 7,
  categoriaNombre: 'Tarjetas gráficas',
  imagenUrl: '/images/products/gpu.jpg'
};

test('muestra la imagen del producto y usa el arte predeterminado si no carga', () => {
  render(<ProductoCard producto={producto} agregar={jest.fn()} />);

  const imagen = screen.getByRole('img', {
    name: 'GeForce RTX demo (imagen referencial)'
  });
  expect(imagen).toHaveAttribute('src', producto.imagenUrl);

  fireEvent.error(imagen);

  expect(screen.queryByRole('img')).not.toBeInTheDocument();
  expect(screen.getByText('FACTORY COMPONENTS')).toBeInTheDocument();
});

test('abre los detalles del producto al pulsar la imagen y permite agregarlo al carrito', async () => {
  const agregar = jest.fn();
  render(<ProductoCard producto={producto} agregar={agregar} />);

  fireEvent.click(screen.getByRole('button', {
    name: 'Ver detalles de GeForce RTX demo'
  }));

  const dialogo = await screen.findByRole('dialog');
  expect(within(dialogo).getByText('Tarjeta de video')).toBeInTheDocument();
  expect(within(dialogo).getByText('7 disponibles')).toBeInTheDocument();

  fireEvent.click(within(dialogo).getByRole('button', { name: 'Agregar al carrito' }));
  expect(agregar).toHaveBeenCalledWith(producto);
});
