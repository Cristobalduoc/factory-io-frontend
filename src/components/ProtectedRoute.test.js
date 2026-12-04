import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../hooks/useAuth';

jest.mock('../hooks/useAuth', () => ({
    useAuth: jest.fn()
}));

function renderAdminRoute() {
    return render(
        <MemoryRouter initialEntries={['/admin']}>
            <Routes>
                <Route element={<ProtectedRoute roles={['ADMIN']} />}>
                    <Route path="/admin" element={<p>Panel de administración</p>} />
                </Route>
                <Route path="/" element={<p>Tienda</p>} />
                <Route path="/login" element={<p>Acceso</p>} />
            </Routes>
        </MemoryRouter>
    );
}

test('redirige al cliente fuera del panel de administración', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, rol: 'CLIENTE' });

    renderAdminRoute();

    expect(screen.getByText('Tienda')).toBeInTheDocument();
    expect(screen.queryByText('Panel de administración')).not.toBeInTheDocument();
});

test('permite al administrador entrar al panel', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, rol: 'ADMIN' });

    renderAdminRoute();

    expect(screen.getByText('Panel de administración')).toBeInTheDocument();
});
