import { fireEvent, render, screen } from '@testing-library/react';
import Inventario from './Inventario';
import ProductoService from '../services/ProductoService';
import CategoriaService from '../services/CategoriaService';

jest.mock('../services/ProductoService', () => ({
    __esModule: true,
    default: { getAllProductos: jest.fn() }
}));

jest.mock('../services/CategoriaService', () => ({
    __esModule: true,
    default: { getAllCategorias: jest.fn() }
}));

beforeEach(() => {
    jest.clearAllMocks();
    ProductoService.getAllProductos.mockResolvedValue({
        data: [
            {
                id: 1,
                nombre: 'GPU Factory',
                descripcion: 'Tarjeta gráfica',
                precio: 599990,
                stock: 7,
                categoriaId: 1,
                categoriaNombre: 'GPU'
            },
            {
                id: 2,
                nombre: 'Procesador Factory',
                descripcion: 'Procesador',
                precio: 329990,
                stock: 0,
                categoriaId: 2,
                categoriaNombre: 'Procesadores'
            }
        ]
    });
    CategoriaService.getAllCategorias.mockResolvedValue({
        data: [
            { id: 1, nombre: 'GPU' },
            { id: 2, nombre: 'Procesadores' }
        ]
    });
});

test('muestra stock y permite filtrar el inventario por categoría', async () => {
    render(<Inventario />);

    expect(await screen.findByText('GPU Factory')).toBeInTheDocument();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Filtrar por categoría'), {
        target: { value: '1' }
    });

    expect(screen.getByText('GPU Factory')).toBeInTheDocument();
    expect(screen.queryByText('Procesador Factory')).not.toBeInTheDocument();
});
