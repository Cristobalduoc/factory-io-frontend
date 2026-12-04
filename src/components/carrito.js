import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { Link } from 'react-router-dom';

export default function Carrito({
    items,
    cambiarCantidad,
    eliminar,
    total,
    confirmarCompra,
    procesando,
    mensaje,
    mensajeTipo,
    puedeComprar,
    mensajeAcceso,
    isAuthenticated
}) {
    return (
        <section className="cart-panel">
            <div className="cart-heading">
                <div>
                    <span className="section-eyebrow">TU SELECCIÓN</span>
                    <h2>Carrito de compras</h2>
                </div>
                <span className="cart-item-count">{items.length}</span>
            </div>

            {items.length === 0 ? (
                <div className="cart-empty">
                    <span className="cart-empty-icon" aria-hidden="true">+</span>
                    <p>Tu carrito está vacío</p>
                    <span>Agrega componentes para empezar.</span>
                </div>
            ) : (
                <div className="cart-items">
                    {items.map(producto => (
                        <article className="cart-item" key={producto.id}>
                            <div className="cart-item-top">
                                <div>
                                    <h3>{producto.nombre}</h3>
                                    <span className="cart-item-unit">
                                        ${Number(producto.precio).toLocaleString('es-CL')} c/u
                                    </span>
                                </div>
                                <Button
                                    variant="link"
                                    className="cart-remove-button"
                                    aria-label={`Quitar ${producto.nombre} del carrito`}
                                    onClick={() => eliminar(producto.id)}
                                >
                                    Quitar
                                </Button>
                            </div>
                            <div className="cart-item-bottom">
                                <div className="quantity-control" aria-label={`Cantidad de ${producto.nombre}`}>
                                    <Button
                                        variant="light"
                                        aria-label={`Disminuir cantidad de ${producto.nombre}`}
                                        onClick={() => cambiarCantidad(producto.id, producto.cantidad - 1)}
                                        disabled={producto.cantidad <= 1}
                                    >
                                        −
                                    </Button>
                                    <span aria-live="polite">{producto.cantidad}</span>
                                    <Button
                                        variant="light"
                                        aria-label={`Aumentar cantidad de ${producto.nombre}`}
                                        onClick={() => cambiarCantidad(producto.id, producto.cantidad + 1)}
                                        disabled={producto.cantidad >= producto.stock}
                                    >
                                        +
                                    </Button>
                                </div>
                                <strong>
                                    ${(Number(producto.precio) * producto.cantidad).toLocaleString('es-CL')}
                                </strong>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <div className="cart-total">
                <span>Total</span>
                <strong>${Number(total).toLocaleString('es-CL')}</strong>
            </div>
            <Button
                variant="primary"
                className="checkout-button"
                disabled={procesando || items.length === 0 || !puedeComprar}
                onClick={confirmarCompra}
            >
                {procesando ? 'Registrando pedido...' : 'Confirmar pedido'}
            </Button>
            {mensaje && <Alert className="cart-message" variant={mensajeTipo} role="status">{mensaje}</Alert>}
            {mensajeAcceso && <p className="cart-note">{mensajeAcceso}</p>}
            {!isAuthenticated && (
                <Link className="cart-login-link" to="/login">Iniciar sesión</Link>
            )}
            {puedeComprar && (
                <p className="cart-note">El pedido quedará registrado; el pago en línea aún no está disponible.</p>
            )}
        </section>
    );
}