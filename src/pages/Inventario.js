import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Form, Spinner, Table } from 'react-bootstrap';
import ProductoService from '../services/ProductoService';
import CategoriaService from '../services/CategoriaService';

function mensajeDeError(error) {
    return error.response?.data?.detail
        || error.response?.data?.message
        || error.response?.data?.error
        || 'No se pudo cargar el inventario.';
}

export default function Inventario() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let mounted = true;
        Promise.all([
            ProductoService.getAllProductos(),
            CategoriaService.getAllCategorias()
        ])
            .then(([respuestaProductos, respuestaCategorias]) => {
                if (!mounted) return;
                setProductos(respuestaProductos.data);
                setCategorias(respuestaCategorias.data);
            })
            .catch((requestError) => {
                if (mounted) setError(mensajeDeError(requestError));
            })
            .finally(() => {
                if (mounted) setCargando(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    const productosFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLocaleLowerCase('es-CL');
        return productos.filter((producto) => {
            const coincideCategoria = categoriaSeleccionada === 'todas'
                || String(producto.categoriaId) === categoriaSeleccionada;
            const coincideNombre = !termino
                || producto.nombre.toLocaleLowerCase('es-CL').includes(termino);
            return coincideCategoria && coincideNombre;
        });
    }, [productos, categoriaSeleccionada, busqueda]);

    const unidadesEnStock = productos.reduce(
        (total, producto) => total + Number(producto.stock || 0),
        0
    );

    return (
        <main className="inventory-page">
            <div className="inventory-shell">
                <header className="inventory-header">
                    <span className="section-eyebrow">FACTORY.IO · VENDEDOR</span>
                    <h1>Inventario</h1>
                    <p>Consulta productos y disponibilidad. Esta vista es de solo lectura.</p>
                </header>

                <section className="inventory-summary" aria-label="Resumen de inventario">
                    <div>
                        <span>Productos</span>
                        <strong>{productos.length}</strong>
                    </div>
                    <div>
                        <span>Categorías</span>
                        <strong>{categorias.length}</strong>
                    </div>
                    <div>
                        <span>Unidades en stock</span>
                        <strong>{unidadesEnStock}</strong>
                    </div>
                </section>

                <section className="inventory-panel" aria-labelledby="inventory-title">
                    <div className="inventory-toolbar">
                        <div>
                            <h2 id="inventory-title">Productos disponibles</h2>
                            <p>{productosFiltrados.length} resultados</p>
                        </div>
                        <div className="inventory-filters">
                            <Form.Group className="inventory-filter" controlId="inventario-busqueda">
                                <Form.Label>Buscar producto</Form.Label>
                                <Form.Control
                                    type="search"
                                    value={busqueda}
                                    onChange={event => setBusqueda(event.target.value)}
                                    placeholder="Nombre del producto"
                                />
                            </Form.Group>
                            <Form.Group className="inventory-filter" controlId="inventario-categoria">
                                <Form.Label>Filtrar por categoría</Form.Label>
                                <Form.Select
                                    value={categoriaSeleccionada}
                                    onChange={event => setCategoriaSeleccionada(event.target.value)}
                                >
                                    <option value="todas">Todas las categorías</option>
                                    {categorias.map(categoria => (
                                        <option key={categoria.id} value={categoria.id}>
                                            {categoria.nombre}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </div>
                    </div>

                    {error && <Alert variant="danger">{error}</Alert>}
                    {cargando ? (
                        <div className="inventory-loading" role="status">
                            <Spinner animation="border" size="sm" />
                            <span>Cargando inventario...</span>
                        </div>
                    ) : productosFiltrados.length === 0 ? (
                        <div className="inventory-empty">
                            No hay productos que coincidan con los filtros.
                        </div>
                    ) : (
                        <div className="inventory-table-wrap">
                            <Table responsive hover className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Producto</th>
                                        <th>Categoría</th>
                                        <th>Precio</th>
                                        <th>Stock</th>
                                        <th>Disponibilidad</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productosFiltrados.map(producto => (
                                        <tr key={producto.id}>
                                            <td>
                                                <strong>{producto.nombre}</strong>
                                                {producto.descripcion && <span>{producto.descripcion}</span>}
                                            </td>
                                            <td>{producto.categoriaNombre || 'Sin categoría'}</td>
                                            <td>${Number(producto.precio).toLocaleString('es-CL')}</td>
                                            <td>{producto.stock}</td>
                                            <td>
                                                <span className={`inventory-status${producto.stock <= 0 ? ' unavailable' : ''}`}>
                                                    {producto.stock <= 0 ? 'Agotado' : 'Disponible'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
