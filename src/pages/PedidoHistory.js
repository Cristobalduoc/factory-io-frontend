import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PedidoService from '../services/PedidoService';
import { useAuth } from '../hooks/useAuth';

function formatoFecha(fecha) {
    if (!fecha) return 'Fecha no disponible';
    const parsed = new Date(fecha);
    return Number.isNaN(parsed.getTime())
        ? fecha
        : parsed.toLocaleString('es-CL');
}

function formatoPrecio(valor) {
    return Number(valor).toLocaleString('es-CL');
}

const etiquetasEstado = {
    RECIBIDO: 'Pedido recibido',
    CONFIRMADO: 'Pedido confirmado',
    EN_PREPARACION: 'En preparación',
    ENVIADO: 'Enviado',
    EN_TRANSITO: 'En tránsito',
    ENTREGADO: 'Entregado'
};

const estadosSiguientes = {
    RECIBIDO: 'EN_PREPARACION',
    CONFIRMADO: 'EN_PREPARACION',
    EN_PREPARACION: 'ENVIADO',
    ENVIADO: 'EN_TRANSITO',
    EN_TRANSITO: 'ENTREGADO'
};

const tonosEstado = {
    RECIBIDO: 'received',
    CONFIRMADO: 'received',
    EN_PREPARACION: 'preparing',
    ENVIADO: 'shipped',
    EN_TRANSITO: 'transit',
    ENTREGADO: 'delivered'
};

function etiquetaEstado(estado) {
    return etiquetasEstado[estado] || estado;
}

function tonoEstado(estado) {
    return tonosEstado[estado] || 'unknown';
}

export default function PedidoHistory() {
    const { rol } = useAuth();
    const esCliente = rol === 'CLIENTE';
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [errorEstado, setErrorEstado] = useState('');
    const [actualizandoId, setActualizandoId] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODOS');

    useEffect(() => {
        let mounted = true;
        setCargando(true);
        setError('');

        const consulta = esCliente
            ? PedidoService.listarMisPedidos()
            : PedidoService.listarTodos();

        consulta
            .then(({ data }) => {
                if (mounted) setPedidos(data);
            })
            .catch((requestError) => {
                if (mounted) {
                    setError(
                        requestError.response?.data?.error
                        || requestError.response?.data?.message
                        || 'No se pudieron cargar los pedidos.'
                    );
                }
            })
            .finally(() => {
                if (mounted) setCargando(false);
            });

        return () => {
            mounted = false;
        };
    }, [esCliente]);

    const avanzarEstado = async (pedidoId) => {
        setActualizandoId(pedidoId);
        setErrorEstado('');
        try {
            const { data } = await PedidoService.avanzarEstado(pedidoId);
            setPedidos((actuales) => actuales.map((pedido) => (
                pedido.id === pedidoId ? data : pedido
            )));
        } catch (requestError) {
            setErrorEstado(
                requestError.response?.data?.error
                || requestError.response?.data?.message
                || 'No se pudo actualizar el estado del pedido.'
            );
        } finally {
            setActualizandoId(null);
        }
    };

    const termino = busqueda.trim().replace(/^#/, '').toLocaleLowerCase('es-CL');
    const pedidosFiltrados = pedidos.filter((pedido) => {
        const coincideEstado = filtroEstado === 'TODOS' || pedido.estado === filtroEstado;
        const coincideBusqueda = !termino
            || String(pedido.id).includes(termino)
            || (pedido.cliente || '').toLocaleLowerCase('es-CL').includes(termino);
        return coincideEstado && coincideBusqueda;
    });

    const limpiarFiltros = () => {
        setBusqueda('');
        setFiltroEstado('TODOS');
    };

    return (
        <main className="orders-page">
            <div className="orders-shell">
                <header className="orders-header">
                    <span className="section-eyebrow">FACTORY.IO · PEDIDOS</span>
                    <h1>{esCliente ? 'Mis pedidos' : 'Gestión de pedidos'}</h1>
                    <p>
                        {esCliente
                            ? 'Revisa tus compras y el detalle de cada pedido.'
                            : 'Consulta los pedidos registrados en la tienda.'}
                    </p>
                </header>

                {error && <Alert variant="danger">{error}</Alert>}
                {errorEstado && <Alert variant="danger" role="alert">{errorEstado}</Alert>}
                {cargando && (
                    <div className="orders-loading" role="status">
                        <Spinner animation="border" size="sm" />
                        <span>Cargando pedidos...</span>
                    </div>
                )}
                {!cargando && !error && pedidos.length === 0 && (
                    <section className="orders-empty">
                        <span className="empty-mark" aria-hidden="true">F</span>
                        <h2>Aún no hay pedidos</h2>
                        <p>
                            {esCliente
                                ? 'Cuando confirmes una compra, aparecerá aquí.'
                                : 'Los pedidos nuevos aparecerán en esta lista.'}
                        </p>
                        <Link to="/">Volver a la tienda</Link>
                    </section>
                )}

                {!cargando && !error && pedidos.length > 0 && (
                    <section className="orders-toolbar" aria-label="Buscar y filtrar pedidos">
                        <Form.Control
                            type="search"
                            aria-label="Buscar por pedido o cliente"
                            placeholder="Buscar por número de pedido o cliente"
                            value={busqueda}
                            onChange={(event) => setBusqueda(event.target.value)}
                        />
                        <Form.Select
                            aria-label="Filtrar por estado"
                            value={filtroEstado}
                            onChange={(event) => setFiltroEstado(event.target.value)}
                        >
                            <option value="TODOS">Todos los estados</option>
                            {Object.entries(etiquetasEstado).map(([estado, etiqueta]) => (
                                <option key={estado} value={estado}>{etiqueta}</option>
                            ))}
                        </Form.Select>
                        {(busqueda || filtroEstado !== 'TODOS') && (
                            <Button variant="link" onClick={limpiarFiltros}>
                                Limpiar filtros
                            </Button>
                        )}
                        <span className="orders-result-count">
                            Mostrando {pedidosFiltrados.length} de {pedidos.length} pedidos
                        </span>
                    </section>
                )}

                {!cargando && !error && pedidos.length > 0 && pedidosFiltrados.length === 0 && (
                    <section className="orders-empty">
                        <h2>No hay pedidos que coincidan</h2>
                        <p>Prueba otra búsqueda o selecciona un estado distinto.</p>
                    </section>
                )}

                {!cargando && !error && pedidosFiltrados.length > 0 && (
                    <section className="orders-list" aria-label="Pedidos">
                        {pedidosFiltrados.map((pedido) => (
                            <article className="order-card" key={pedido.id}>
                                <header className="order-card-header">
                                    <div>
                                        <h2>Pedido #{pedido.id}</h2>
                                        <time dateTime={pedido.fecha}>
                                            {formatoFecha(pedido.fecha)}
                                        </time>
                                        {!esCliente && (
                                            <p className="order-customer">
                                                Cliente: {pedido.cliente || 'Sin cuenta asociada'}
                                            </p>
                                        )}
                                    </div>
                                    <div className="order-status-actions">
                                        <Badge className={`order-status-badge status-tone-${tonoEstado(pedido.estado)}`}>
                                            {etiquetaEstado(pedido.estado)}
                                        </Badge>
                                        {!esCliente && estadosSiguientes[pedido.estado] && (
                                            <Button
                                                variant="light"
                                                className={`order-status-button status-tone-${tonoEstado(estadosSiguientes[pedido.estado])}`}
                                                size="sm"
                                                disabled={actualizandoId !== null}
                                                onClick={() => avanzarEstado(pedido.id)}
                                            >
                                                {actualizandoId === pedido.id
                                                    ? 'Actualizando...'
                                                    : `Avanzar a ${etiquetaEstado(estadosSiguientes[pedido.estado])}`}
                                            </Button>
                                        )}
                                    </div>
                                </header>

                                <ul className="order-items">
                                    {pedido.items.map((item, index) => (
                                        <li key={`${pedido.id}-${item.productoId}-${index}`}>
                                            <div>
                                                <strong>{item.productoNombre}</strong>
                                                <span>
                                                    {item.cantidad} × ${formatoPrecio(item.precioUnitario)}
                                                </span>
                                            </div>
                                            <strong>${formatoPrecio(item.subtotal)}</strong>
                                        </li>
                                    ))}
                                </ul>

                                <footer className="order-card-total">
                                    <span>Total</span>
                                    <strong>${formatoPrecio(pedido.total)}</strong>
                                </footer>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </main>
    );
}
