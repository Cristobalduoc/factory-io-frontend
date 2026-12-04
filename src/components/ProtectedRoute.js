import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Ruta protegida: si no hay token en memoria, redirige a /login.
export default function ProtectedRoute({ roles }) {
    const { isAuthenticated, rol, cargando } = useAuth();
    if (cargando) {
        return <div role="status" className="container py-5">Comprobando sesión...</div>;
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (roles && !roles.includes(rol)) {
        return <Navigate to="/" replace />;
    }
    return <Outlet />;
}
