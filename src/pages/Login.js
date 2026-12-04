import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login, cargando, error, isAuthenticated, usuario, rol } = useAuth();
    const navigate = useNavigate();

    const ingresar = async (e) => {
        e.preventDefault();
        const ok = await login(username, password);
        if (ok) {
            navigate('/');
        }
    };

    return (
        <AuthLayout
            eyebrow={isAuthenticated ? 'SESIÓN ACTIVA' : 'ACCESO A TU CUENTA'}
            title={isAuthenticated ? 'Ya estás dentro.' : 'Qué bueno verte.'}
            description={isAuthenticated
                ? `Sesión iniciada como ${usuario} · ${rol}.`
                : 'Ingresa para revisar tus pedidos o continuar gestionando la tienda.'}
        >
            {isAuthenticated ? (
                <Button as={Link} to="/" className="auth-submit">
                    Ir a la tienda
                </Button>
            ) : (
                <>
                    {error && <Alert variant="danger" role="alert">{error}</Alert>}
                    <Form onSubmit={ingresar} className="auth-form">
                        <Form.Group controlId="login-username" className="mb-3">
                            <Form.Label>Nombre de usuario</Form.Label>
                            <Form.Control
                                type="text"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                autoComplete="username"
                                placeholder="Tu usuario"
                                required
                            />
                        </Form.Group>
                        <Form.Group controlId="login-password" className="mb-3">
                            <Form.Label>Contraseña</Form.Label>
                            <Form.Control
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="current-password"
                                placeholder="Tu contraseña"
                                required
                            />
                        </Form.Group>
                        <Button type="submit" className="auth-submit" disabled={cargando}>
                            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                        </Button>
                    </Form>
                    <div className="auth-switch">
                        <span>¿Primera vez por aquí?</span>
                        <Link to="/registro">Crear cuenta de cliente <span aria-hidden="true">→</span></Link>
                    </div>
                </>
            )}
        </AuthLayout>
    );
}
