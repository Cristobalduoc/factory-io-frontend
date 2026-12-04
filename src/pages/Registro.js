import React, { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import AuthService from '../services/AuthService';
import AuthLayout from '../components/AuthLayout';

export default function Registro() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);
    const [registrado, setRegistrado] = useState(false);

    const registrar = async (event) => {
        event.preventDefault();
        setError('');

        if (password !== confirmacion) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setCargando(true);
        try {
            await AuthService.registrarCliente(username, password);
            setRegistrado(true);
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail
                || requestError.response?.data?.message
                || requestError.response?.data?.error
                || 'No se pudo crear la cuenta. Revisa los datos e inténtalo nuevamente.'
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <AuthLayout
            eyebrow="ÚNETE A FACTORY.IO"
            title="Arma tu cuenta."
            description="Crea tu perfil de Cliente para comprar y seguir tus pedidos."
        >
            {registrado ? (
                <>
                    <Alert variant="success" role="status">
                        Cuenta creada. Ya puedes iniciar sesión.
                    </Alert>
                    <Button as={Link} to="/login" className="auth-submit">
                        Ir a iniciar sesión
                    </Button>
                </>
            ) : (
                <>
                    {error && <Alert variant="danger" role="alert">{error}</Alert>}
                    <Form onSubmit={registrar} className="auth-form">
                        <Form.Group controlId="registro-username" className="mb-3">
                            <Form.Label>Nombre de usuario</Form.Label>
                            <Form.Control
                                type="text"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                minLength={3}
                                maxLength={50}
                                autoComplete="username"
                                placeholder="Elige un usuario"
                                required
                            />
                        </Form.Group>
                        <Form.Group controlId="registro-password" className="mb-3">
                            <Form.Label>Contraseña</Form.Label>
                            <Form.Control
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                minLength={12}
                                maxLength={72}
                                autoComplete="new-password"
                                placeholder="Mínimo 12 caracteres"
                                required
                            />
                            <Form.Text>Debe tener entre 12 y 72 caracteres.</Form.Text>
                        </Form.Group>
                        <Form.Group controlId="registro-confirmacion" className="mb-3">
                            <Form.Label>Confirmar contraseña</Form.Label>
                            <Form.Control
                                type="password"
                                value={confirmacion}
                                onChange={(event) => setConfirmacion(event.target.value)}
                                autoComplete="new-password"
                                placeholder="Repite tu contraseña"
                                required
                            />
                        </Form.Group>
                        <Button type="submit" className="auth-submit" disabled={cargando}>
                            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
                        </Button>
                    </Form>
                    <div className="auth-switch">
                        <span>¿Ya tienes una cuenta?</span>
                        <Link to="/login">Iniciar sesión <span aria-hidden="true">→</span></Link>
                    </div>
                </>
            )}
        </AuthLayout>
    );
}
