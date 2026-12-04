

import React, { useState, useEffect } from 'react';

import ProductoCard from '../components/ProductoCard';
import ProductoService from '../services/ProductoService';
import CategoriaService from '../services/CategoriaService';
import PedidoService from '../services/PedidoService';

import { Alert, Form } from 'react-bootstrap';

import { useCarrito } from "../hooks/useCarrito";
import { useAuth } from "../hooks/useAuth";
import Carrito from "../components/carrito.js";

const ProductoList = () => {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
    const [errorCarga, setErrorCarga] = useState('');
    const [procesando, setProcesando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [mensajeTipo, setMensajeTipo] = useState('success');
    const { isAuthenticated, rol } = useAuth();
    const {
        carrito,
        agregar,
        cambiarCantidad,
        eliminar,
        vaciarCarrito,
        total
    } = useCarrito();

    useEffect(() => {
        cargarCatalogo();
    }, []);

    const cargarCatalogo = async () => {
        try {
            const [respuestaProductos, respuestaCategorias] = await Promise.all([
                ProductoService.getAllProductos(),
                CategoriaService.getAllCategorias()
            ]);
            setProductos(respuestaProductos.data);
            setCategorias(respuestaCategorias.data);
            setErrorCarga('');
        } catch (error) {
            setErrorCarga(
                error.response?.data?.detail
                || error.response?.data?.message
                || 'No se pudieron cargar los productos y las categorías.'
            );
        }
    };

    const confirmarCompra = async () => {
        if (procesando || carrito.length === 0 || !puedeComprar) return;

        setProcesando(true);
        setMensaje("");

        try {
            const items = carrito.map(p => ({
                productoId: p.id,
                cantidad: p.cantidad
            }));
            const { data } = await PedidoService.crearPedido(items);

            vaciarCarrito();
            setMensajeTipo('success');
            setMensaje(
                `Pedido #${data.id} registrado. Total: $${Number(data.total).toLocaleString("es-CL")}`
            );
            cargarCatalogo();
        } catch (error) {
            setMensajeTipo('danger');
            setMensaje(
                error.response?.data?.error || "No se pudo confirmar la compra"
            );
        } finally {
            setProcesando(false);
        }
    };

    const productosFiltrados = categoriaSeleccionada === 'todas'
        ? productos
        : productos.filter(
            producto => String(producto.categoriaId) === categoriaSeleccionada
        );
    const puedeComprar = isAuthenticated && ['ADMIN', 'CLIENTE'].includes(rol);
    const mensajeAcceso = !isAuthenticated
        ? 'Inicia sesión con una cuenta Cliente para confirmar el pedido.'
        : rol === 'VENDEDOR'
            ? 'El perfil Vendedor no puede confirmar compras.'
            : '';

    return (
        <main className="storefront">
            <div className="store-shell">
                <section className="store-hero">
                    <div className="hero-copy">
                        <span className="hero-eyebrow">FACTORY.IO · HARDWARE STORE</span>
                        <h1>Arma tu próximo<br /><span>gran setup.</span></h1>
                        <p>Componentes para jugar, crear y llevar tu equipo más lejos.</p>
                        <div className="hero-stats">
                            <div>
                                <strong>{productos.length.toString().padStart(2, '0')}</strong>
                                <span>productos</span>
                            </div>
                            <div className="hero-stat-divider" />
                            <div>
                                <strong>{categorias.length.toString().padStart(2, '0')}</strong>
                                <span>categorías</span>
                            </div>
                        </div>
                    </div>
                    <div className="hero-art" aria-hidden="true">
                        <span className="hero-orbit hero-orbit-one" />
                        <span className="hero-orbit hero-orbit-two" />
                        <span className="hero-chip">F / 01</span>
                        <span className="hero-art-caption">PERFORMANCE<br />STARTS HERE</span>
                    </div>
                </section>

                <div className="store-layout">
                    <section className="catalog-column" aria-labelledby="catalog-heading">
                        <div className="catalog-heading">
                            <div>
                                <span className="section-eyebrow">EQUIPA TU ESPACIO</span>
                                <h2 id="catalog-heading">Componentes destacados</h2>
                                <p>Encuentra la pieza que le falta a tu setup.</p>
                            </div>
                            <Form.Group className="category-filter" controlId="filtro-categoria">
                                <Form.Label>Filtrar por categoría</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={categoriaSeleccionada}
                                    onChange={event => setCategoriaSeleccionada(event.target.value)}
                                >
                                    <option value="todas">Todas las categorías</option>
                                    {categorias.map(categoria => (
                                        <option key={categoria.id} value={categoria.id}>
                                            {categoria.nombre}
                                        </option>
                                    ))}
                                </Form.Control>
                            </Form.Group>
                        </div>

                        <div className="catalog-result-count">
                            {productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto' : 'productos'}
                        </div>
                        {errorCarga && <Alert variant="danger">{errorCarga}</Alert>}
                        {productosFiltrados.length === 0 ? (
                            <div className="catalog-empty">
                                <span className="empty-mark" aria-hidden="true">F</span>
                                <p>No hay productos en esta categoría.</p>
                            </div>
                        ) : (
                            <div className="product-grid">
                                {productosFiltrados.map(prod => (
                                    <ProductoCard key={prod.id} producto={prod} agregar={agregar} />
                                ))}
                            </div>
                        )}
                    </section>

                    <aside className="cart-column" aria-label="Resumen del carrito">
                        <Carrito
                            items={carrito}
                            cambiarCantidad={cambiarCantidad}
                            eliminar={eliminar}
                            total={total}
                            confirmarCompra={confirmarCompra}
                            procesando={procesando}
                            mensaje={mensaje}
                            mensajeTipo={mensajeTipo}
                            puedeComprar={puedeComprar}
                            mensajeAcceso={mensajeAcceso}
                            isAuthenticated={isAuthenticated}
                        />
                    </aside>
                </div>
            </div>
        </main>
    );
}

export default ProductoList;