import React from 'react';
import { render, screen } from '@testing-library/react';
import authService from '../services/AuthService';
import { AuthProvider } from './AuthContext';
import { useAuth } from '../hooks/useAuth';

jest.mock('../services/AuthService', () => ({
  __esModule: true,
  default: {
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
    me: jest.fn()
  }
}));

function AuthState() {
  const { isAuthenticated, usuario, rol, cargando } = useAuth();
  return (
    <div>
      {cargando ? 'cargando' : `${isAuthenticated}:${usuario}:${rol}`}
    </div>
  );
}

test('restaura la sesión desde el refresh token al iniciar la aplicación', async () => {
  authService.refresh.mockResolvedValue({ accessToken: 'access-token' });
  authService.me.mockResolvedValue({ username: 'cliente', role: 'CLIENTE' });

  render(
    <AuthProvider>
      <AuthState />
    </AuthProvider>
  );

  expect(await screen.findByText('true:cliente:CLIENTE')).toBeInTheDocument();
});
