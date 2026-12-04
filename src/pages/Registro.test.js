import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Registro from './Registro';
import AuthService from '../services/AuthService';

jest.mock('../services/AuthService', () => ({
    __esModule: true,
    default: {
        registrarCliente: jest.fn()
    }
}));

function renderPage() {
    return render(
        <MemoryRouter>
            <Registro />
        </MemoryRouter>
    );
}

beforeEach(() => {
    jest.clearAllMocks();
});

test('registra una cuenta de cliente y permite ir al login', async () => {
    AuthService.registrarCliente.mockResolvedValue({ username: 'cliente-nuevo', rol: 'CLIENTE' });
    renderPage();

    fireEvent.change(screen.getByLabelText('Nombre de usuario'), {
        target: { value: 'cliente-nuevo' }
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
        target: { value: 'clave-segura-123' }
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
        target: { value: 'clave-segura-123' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
        'Cuenta creada. Ya puedes iniciar sesión.'
    );
    expect(AuthService.registrarCliente).toHaveBeenCalledWith(
        'cliente-nuevo',
        'clave-segura-123'
    );
    expect(screen.getByRole('button', { name: 'Ir a iniciar sesión' })).toHaveAttribute(
        'href',
        '/login'
    );
});

test('no envía el formulario cuando las contraseñas no coinciden', async () => {
    renderPage();

    fireEvent.change(screen.getByLabelText('Nombre de usuario'), {
        target: { value: 'cliente-nuevo' }
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
        target: { value: 'clave-segura-123' }
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
        target: { value: 'otra-clave-segura' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Las contraseñas no coinciden.'
    );
    await waitFor(() => {
        expect(AuthService.registrarCliente).not.toHaveBeenCalled();
    });
});
