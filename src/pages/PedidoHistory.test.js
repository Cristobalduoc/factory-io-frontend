import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PedidoHistory from './PedidoHistory';
import PedidoService from '../services/PedidoService';
import { useAuth } from '../hooks/useAuth';

jest.mock('../services/PedidoService', () => ({
    __esModule: true,
    default: {
        listarMisPedidos: jest.fn(),
        listarTodos: jest.fn(),
        avanzarEstado: jest.fn()
    }
}));

jest.mock('../hooks/useAuth', () => ({
    useAuth: jest.fn()
}));

function renderPage() {
    return render(
        <MemoryRouter>
            <PedidoHistory />
        </MemoryRouter>
    );
}

beforeEach(() => {
    jest.clearAllMocks();
});

test('clientes ven solo su historial con el detalle del pedido', async () => {
    useAuth.mockReturnValue({ rol: 'CLIENTE' });
    PedidoService.listarMisPedidos.mockResolvedValue({
        data: [{
            id: 2,
            fecha: '2026-12-03T23:00:00',
            total: 1250,
            estado: 'CONFIRMADO',
            items: [{
                productoId: 7,
                productoNombre: 'GPU Factory',
                cantidad: 1,
                precioUnitario: 1250,
                subtotal: 1250
            }]
        }]
    });

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Pedido #2' })).toBeInTheDocument();
    expect(screen.getByText('GPU Factory')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Avanzar a/ })).not.toBeInTheDocument();
    expect(PedidoService.listarMisPedidos).toHaveBeenCalledTimes(1);
    expect(PedidoService.listarTodos).not.toHaveBeenCalled();
});

test('vendedores pueden avanzar el estado y la lista refleja el cambio', async () => {
    useAuth.mockReturnValue({ rol: 'VENDEDOR' });
    const pedido = {
        id: 3,
        fecha: '2026-12-03T23:00:00',
        total: 500,
        estado: 'RECIBIDO',
        cliente: 'cliente',
        items: []
    };
    PedidoService.listarTodos.mockResolvedValue({ data: [pedido] });
    PedidoService.avanzarEstado.mockResolvedValue({
        data: { ...pedido, estado: 'EN_PREPARACION' }
    });

    renderPage();

    fireEvent.click(await screen.findByRole('button', {
        name: 'Avanzar a En preparación'
    }));

    await waitFor(() => {
        expect(PedidoService.avanzarEstado).toHaveBeenCalledWith(3);
    });
    expect(await screen.findByText('En preparación')).toBeInTheDocument();
});

test('vendedores buscan pedidos por cliente y filtran por estado', async () => {
    useAuth.mockReturnValue({ rol: 'VENDEDOR' });
    PedidoService.listarTodos.mockResolvedValue({
        data: [
            {
                id: 11,
                fecha: '2026-12-03T23:00:00',
                total: 500,
                estado: 'RECIBIDO',
                cliente: 'Diego',
                items: []
            },
            {
                id: 12,
                fecha: '2026-12-03T23:00:00',
                total: 700,
                estado: 'EN_TRANSITO',
                cliente: 'Camila',
                items: []
            }
        ]
    });

    renderPage();

    fireEvent.change(await screen.findByRole('combobox', { name: 'Filtrar por estado' }), {
        target: { value: 'EN_TRANSITO' }
    });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar por pedido o cliente' }), {
        target: { value: 'camila' }
    });

    expect(await screen.findByRole('heading', { name: 'Pedido #12' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Pedido #11' })).not.toBeInTheDocument();
    expect(screen.getByText('Mostrando 1 de 2 pedidos')).toBeInTheDocument();
});

test('vendedores consultan la lista global de pedidos', async () => {
    useAuth.mockReturnValue({ rol: 'VENDEDOR' });
    PedidoService.listarTodos.mockResolvedValue({
        data: [{
            id: 3,
            fecha: '2026-12-03T23:00:00',
            total: 500,
            estado: 'CONFIRMADO',
            cliente: 'cliente',
            items: []
        }]
    });

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Pedido #3' })).toBeInTheDocument();
    expect(screen.getByText('Cliente: cliente')).toBeInTheDocument();
    expect(PedidoService.listarTodos).toHaveBeenCalledTimes(1);
    expect(PedidoService.listarMisPedidos).not.toHaveBeenCalled();
});
