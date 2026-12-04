import { fireEvent, render, screen } from '@testing-library/react';
import ProductoList from './ProductoList';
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

jest.mock('../services/PedidoService', () => ({
    __esModule: true,
    default: { crearPedido: jest.fn() }
}));

jest.mock('../hooks/useAuth', () => ({
    useAuth: () => ({ isAuthenticated: true, rol: 'CLIENTE' })
}));

test('filters products by their category', async () => {
    ProductoService.getAllProductos.mockResolvedValue({
        data: [
            {
                id: 1,
                nombre: 'Procesador Factory',
                precio: 329990,
                stock: 12,
                categoriaId: 2,
                categoriaNombre: 'Procesadores'
            },
            {
                id: 3,
                nombre: 'GPU Factory',
                precio: 599990,
                stock: 8,
                categoriaId: 1,
                categoriaNombre: 'GPU'
            }
        ]
    });
    CategoriaService.getAllCategorias.mockResolvedValue({
        data: [
            { id: 1, nombre: 'GPU' },
            { id: 2, nombre: 'Procesadores' }
        ]
    });

    render(<ProductoList />);

    expect(await screen.findByText('Procesador Factory')).toBeInTheDocument();
    expect(screen.getByText('GPU Factory')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filtrar por categoría'), {
        target: { value: '1' }
    });

    expect(screen.getByText('GPU Factory')).toBeInTheDocument();
    expect(screen.queryByText('Procesador Factory')).not.toBeInTheDocument();
});
