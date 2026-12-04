import { fireEvent, render, screen, within } from '@testing-library/react';
import AdminManagement from './AdminManagement';
import ProductoService from '../services/ProductoService';
import CategoriaService from '../services/CategoriaService';
import UsuarioService from '../services/UsuarioService';

jest.mock('../services/ProductoService', () => ({
    __esModule: true,
    default: {
        getAllProductos: jest.fn(),
        createProducto: jest.fn(),
        updateProducto: jest.fn(),
        deleteProducto: jest.fn()
    }
}));

jest.mock('../services/CategoriaService', () => ({
    __esModule: true,
    default: {
        getAllCategorias: jest.fn(),
        createCategoria: jest.fn(),
        updateCategoria: jest.fn(),
        deleteCategoria: jest.fn()
    }
}));

jest.mock('../services/UsuarioService', () => ({
    __esModule: true,
    default: {
        getAllUsuarios: jest.fn(),
        createUsuario: jest.fn(),
        updateRol: jest.fn()
    }
}));

jest.mock('../hooks/useAuth', () => ({
    useAuth: () => ({ usuario: 'root-admin' })
}));

beforeEach(() => {
    jest.clearAllMocks();
    ProductoService.getAllProductos.mockResolvedValue({
        data: [{
            id: 1,
            nombre: 'GPU Factory',
            descripcion: 'Tarjeta de video',
            precio: 599990,
            stock: 7,
            categoriaId: 1,
            categoriaNombre: 'GPU'
        }]
    });
    CategoriaService.getAllCategorias.mockResolvedValue({
        data: [{ id: 1, nombre: 'GPU', descripcion: 'Tarjetas gráficas' }]
    });
    UsuarioService.getAllUsuarios.mockResolvedValue({
        data: [
            { id: 1, username: 'admin', rol: 'ADMIN' },
            { id: 2, username: 'cliente-demo', rol: 'CLIENTE' }
        ]
    });
});

test('carga catálogo, categorías y usuarios para administración', async () => {
    render(<AdminManagement />);

    expect(await screen.findByText('GPU Factory')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Usuarios' }));
    expect(screen.getByText('admin')).toBeInTheDocument();
    expect(ProductoService.getAllProductos).toHaveBeenCalledTimes(1);
    expect(CategoriaService.getAllCategorias).toHaveBeenCalledTimes(1);
    expect(UsuarioService.getAllUsuarios).toHaveBeenCalledTimes(1);
});

test('crea un producto usando los datos del formulario', async () => {
    ProductoService.createProducto.mockResolvedValue({ data: { id: 2 } });
    render(<AdminManagement />);

    await screen.findByText('GPU Factory');
    fireEvent.change(screen.getByLabelText('Nombre del producto'), {
        target: { value: 'Monitor Factory' }
    });
    fireEvent.change(screen.getByLabelText('Descripción'), {
        target: { value: 'Monitor de prueba' }
    });
    fireEvent.change(screen.getByLabelText('Ruta o URL de imagen (opcional)'), {
        target: { value: '/images/products/monitor.jpg' }
    });
    fireEvent.change(screen.getByLabelText('Precio'), {
        target: { value: '250000' }
    });
    fireEvent.change(screen.getByLabelText('Stock'), {
        target: { value: '4' }
    });
    fireEvent.change(screen.getByLabelText('Categoría'), {
        target: { value: '1' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(await screen.findByText('Producto creado.')).toBeInTheDocument();
    expect(ProductoService.createProducto).toHaveBeenCalledWith({
        nombre: 'Monitor Factory',
        descripcion: 'Monitor de prueba',
        imagenUrl: '/images/products/monitor.jpg',
        precio: 250000,
        stock: 4,
        categoriaId: 1
    });
});

test('permite al administrador cambiar el rol de otro usuario', async () => {
    UsuarioService.updateRol.mockResolvedValue({
        data: { id: 2, username: 'cliente-demo', rol: 'VENDEDOR' }
    });
    render(<AdminManagement />);

    await screen.findByText('GPU Factory');
    fireEvent.click(screen.getByRole('tab', { name: 'Usuarios' }));
    fireEvent.change(screen.getByLabelText('Rol de cliente-demo'), {
        target: { value: 'VENDEDOR' }
    });
    const clienteRow = screen.getByText('cliente-demo').closest('tr');
    fireEvent.click(within(clienteRow).getByRole('button', { name: 'Guardar rol' }));

    expect(await screen.findByText(/iniciar sesión nuevamente/)).toBeInTheDocument();
    expect(UsuarioService.updateRol).toHaveBeenCalledWith(2, 'VENDEDOR');
});

test('deshabilita cambios de rol para las cuentas administrador', async () => {
    render(<AdminManagement />);

    await screen.findByText('GPU Factory');
    fireEvent.click(screen.getByRole('tab', { name: 'Usuarios' }));

    expect(screen.getByLabelText('Rol de admin')).toBeDisabled();
    expect(screen.getByText('No se puede cambiar el rol de otra cuenta Admin.')).toBeInTheDocument();
});

test('no ofrece ADMIN como rol al crear o promover usuarios', async () => {
    render(<AdminManagement />);

    await screen.findByText('GPU Factory');
    fireEvent.click(screen.getByRole('tab', { name: 'Usuarios' }));

    expect(within(screen.getByLabelText('Rol'))
        .queryByRole('option', { name: 'Administrador' })).not.toBeInTheDocument();
    expect(within(screen.getByLabelText('Rol de cliente-demo'))
        .queryByRole('option', { name: 'Administrador' })).not.toBeInTheDocument();
});
