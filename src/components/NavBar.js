import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function StoreNavBar() {
    const { isAuthenticated, usuario, rol, cargando, errorCierreSesion, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <>
            {errorCierreSesion && (
                <Alert variant="danger" role="alert" className="mb-0">
                    {errorCierreSesion}
                </Alert>
            )}
            <Navbar expand="lg" className="store-navbar">
                <Container className="store-nav-container">
                    <Navbar.Brand as={Link} to="/" className="store-brand">
                        <span className="brand-mark" aria-hidden="true">F</span>
                        <span>factory<span className="brand-accent">.io</span></span>
                    </Navbar.Brand>
                    <Navbar.Toggle aria-controls="store-navbar-collapse" />
                    <Navbar.Collapse id="store-navbar-collapse">
                        <Nav className="me-auto store-nav-links">
                            <Nav.Link as={Link} to="/">Tienda</Nav.Link>
                            <Nav.Link as={Link} to="/blog">Blog</Nav.Link>
                            <Nav.Link as={Link} to="/nosotros">Nosotros</Nav.Link>
                            <Nav.Link as={Link} to="/contacto">Contacto</Nav.Link>
                            {isAuthenticated && (
                                <Nav.Link as={Link} to="/pedidos">
                                    {rol === 'CLIENTE' ? 'Mis pedidos' : 'Gestión de pedidos'}
                                </Nav.Link>
                            )}
                            {isAuthenticated && rol === 'ADMIN' && (
                                <Nav.Link as={Link} to="/admin">Administración</Nav.Link>
                            )}
                            {isAuthenticated && rol === 'VENDEDOR' && (
                                <Nav.Link as={Link} to="/inventario">Inventario</Nav.Link>
                            )}
                            {!isAuthenticated && !cargando && (
                                <Nav.Link as={Link} to="/login">Acceso</Nav.Link>
                            )}
                            {!isAuthenticated && !cargando && (
                                <Nav.Link as={Link} to="/registro">Crear cuenta</Nav.Link>
                            )}
                        </Nav>
                        <Nav className="store-account-nav">
                            {isAuthenticated ? (
                                <>
                                    <Navbar.Text className="store-greeting">
                                        Hola, {usuario} · {rol}
                                    </Navbar.Text>
                                    <Button variant="outline-light" size="sm" onClick={handleLogout}>
                                        Cerrar sesión
                                    </Button>
                                </>
                            ) : !cargando ? (
                                <Nav.Link as={Link} to="/login" className="store-login-link">
                                    Iniciar sesión
                                </Nav.Link>
                            ) : null}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </>
    );
}

export default StoreNavBar;
