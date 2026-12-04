import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Form,
    Spinner,
    Tab,
    Table,
    Tabs
} from 'react-bootstrap';
import ProductoService from '../services/ProductoService';
import CategoriaService from '../services/CategoriaService';
import UsuarioService from '../services/UsuarioService';
import { useAuth } from '../hooks/useAuth';

const nuevoProducto = {
    nombre: '',
    descripcion: '',
    imagenUrl: '',
    precio: '',
    stock: '',
    categoriaId: ''
};

const nuevaCategoria = { nombre: '', descripcion: '' };
const nuevoUsuario = { username: '', password: '', rol: 'CLIENTE' };

function mensajeDeError(error) {
    return error.response?.data?.detail
        || error.response?.data?.message
        || error.response?.data?.error
        || error.message
        || 'No se pudo completar la operación.';
}

export default function AdminManagement() {
    const { usuario: usuarioActual } = useAuth();
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [rolesUsuarios, setRolesUsuarios] = useState({});
    const [productoForm, setProductoForm] = useState(nuevoProducto);
    const [categoriaForm, setCategoriaForm] = useState(nuevaCategoria);
    const [usuarioForm, setUsuarioForm] = useState(nuevoUsuario);
    const [productoEditando, setProductoEditando] = useState(null);
    const [categoriaEditando, setCategoriaEditando] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const cargarDatos = useCallback(async (mostrarCarga = true) => {
        if (mostrarCarga) setCargando(true);
        try {
            const [respuestaProductos, respuestaCategorias, respuestaUsuarios] = await Promise.all([
                ProductoService.getAllProductos(),
                CategoriaService.getAllCategorias(),
                UsuarioService.getAllUsuarios()
            ]);
            setProductos(respuestaProductos.data);
            setCategorias(respuestaCategorias.data);
            setUsuarios(respuestaUsuarios.data);
            setRolesUsuarios(Object.fromEntries(
                respuestaUsuarios.data.map(usuario => [usuario.id, usuario.rol])
            ));
            setError('');
            return true;
        } catch (requestError) {
            setError(mensajeDeError(requestError));
            return false;
        } finally {
            if (mostrarCarga) setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    const ejecutar = async (accion, mensajeExito) => {
        setError('');
        setMensaje('');
        setGuardando(true);
        try {
            await accion();
            const actualizado = await cargarDatos(false);
            if (actualizado) setMensaje(mensajeExito);
            return actualizado;
        } catch (requestError) {
            setError(mensajeDeError(requestError));
            return false;
        } finally {
            setGuardando(false);
        }
    };

    const guardarProducto = async (event) => {
        event.preventDefault();
        const payload = {
            nombre: productoForm.nombre.trim(),
            descripcion: productoForm.descripcion.trim(),
            imagenUrl: productoForm.imagenUrl.trim() || null,
            precio: Number(productoForm.precio),
            stock: Number(productoForm.stock),
            categoriaId: Number(productoForm.categoriaId)
        };
        const guardandoExistente = productoEditando !== null;

        const guardado = await ejecutar(
            () => guardandoExistente
                ? ProductoService.updateProducto(productoEditando, payload)
                : ProductoService.createProducto(payload),
            guardandoExistente ? 'Producto actualizado.' : 'Producto creado.'
        );
        if (guardado) {
            setProductoForm(nuevoProducto);
            setProductoEditando(null);
        }
    };

    const editarProducto = (producto) => {
        setProductoEditando(producto.id);
        setProductoForm({
            nombre: producto.nombre,
            descripcion: producto.descripcion || '',
            imagenUrl: producto.imagenUrl || '',
            precio: String(producto.precio),
            stock: String(producto.stock),
            categoriaId: String(producto.categoriaId || '')
        });
        setMensaje('');
        setError('');
    };

    const eliminarProducto = async (producto) => {
        if (!window.confirm(`¿Eliminar el producto "${producto.nombre}"?`)) return;
        await ejecutar(
            () => ProductoService.deleteProducto(producto.id),
            'Producto eliminado.'
        );
    };

    const guardarCategoria = async (event) => {
        event.preventDefault();
        const payload = {
            nombre: categoriaForm.nombre.trim(),
            descripcion: categoriaForm.descripcion.trim()
        };
        const guardandoExistente = categoriaEditando !== null;

        const guardada = await ejecutar(
            () => guardandoExistente
                ? CategoriaService.updateCategoria(categoriaEditando, payload)
                : CategoriaService.createCategoria(payload),
            guardandoExistente ? 'Categoría actualizada.' : 'Categoría creada.'
        );
        if (guardada) {
            setCategoriaForm(nuevaCategoria);
            setCategoriaEditando(null);
        }
    };

    const editarCategoria = (categoria) => {
        setCategoriaEditando(categoria.id);
        setCategoriaForm({
            nombre: categoria.nombre,
            descripcion: categoria.descripcion || ''
        });
        setMensaje('');
        setError('');
    };

    const eliminarCategoria = async (categoria) => {
        if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
        await ejecutar(
            () => CategoriaService.deleteCategoria(categoria.id),
            'Categoría eliminada.'
        );
    };

    const crearUsuario = async (event) => {
        event.preventDefault();
        const payload = {
            username: usuarioForm.username.trim(),
            password: usuarioForm.password,
            rol: usuarioForm.rol
        };
        const creado = await ejecutar(
            () => UsuarioService.createUsuario(payload),
            'Usuario creado.'
        );
        if (creado) setUsuarioForm(nuevoUsuario);
    };

    const actualizarRolUsuario = async (usuario) => {
        const nuevoRol = rolesUsuarios[usuario.id];
        if (nuevoRol === usuario.rol) return;
        await ejecutar(
            () => UsuarioService.updateRol(usuario.id, nuevoRol),
            'Rol actualizado. El usuario debe iniciar sesión nuevamente para aplicar el cambio.'
        );
    };

    return (
        <main className="admin-page">
            <div className="admin-shell">
                <header className="admin-header">
                    <span className="section-eyebrow">FACTORY.IO · ADMIN</span>
                    <h1>Administración</h1>
                    <p>Administra el catálogo, las categorías y las cuentas de la tienda.</p>
                </header>

                {error && <Alert variant="danger" role="alert">{error}</Alert>}
                {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}
                {cargando ? (
                    <div className="admin-loading" role="status">
                        <Spinner animation="border" size="sm" />
                        <span>Cargando datos de administración...</span>
                    </div>
                ) : (
                    <Tabs defaultActiveKey="productos" className="admin-tabs" mountOnEnter>
                        <Tab eventKey="productos" title="Productos">
                            <section className="admin-panel">
                                <h2>{productoEditando ? 'Editar producto' : 'Nuevo producto'}</h2>
                                {categorias.length === 0 && (
                                    <Alert variant="warning">
                                        Crea una categoría antes de agregar productos.
                                    </Alert>
                                )}
                                <Form className="admin-form" onSubmit={guardarProducto}>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-nombre">Nombre del producto</Form.Label>
                                        <Form.Control
                                            id="producto-nombre"
                                            value={productoForm.nombre}
                                            onChange={event => setProductoForm({
                                                ...productoForm, nombre: event.target.value
                                            })}
                                            maxLength={255}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-descripcion">Descripción</Form.Label>
                                        <Form.Control
                                            id="producto-descripcion"
                                            value={productoForm.descripcion}
                                            onChange={event => setProductoForm({
                                                ...productoForm, descripcion: event.target.value
                                            })}
                                            maxLength={255}
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-imagen-url">Ruta o URL de imagen (opcional)</Form.Label>
                                        <Form.Control
                                            id="producto-imagen-url"
                                            pattern="(/images/products/[A-Za-z0-9._-]+|https://.*)"
                                            placeholder="/images/products/gpu.jpg"
                                            value={productoForm.imagenUrl}
                                            onChange={event => setProductoForm({
                                                ...productoForm, imagenUrl: event.target.value
                                            })}
                                            maxLength={2048}
                                        />
                                        <Form.Text>Usa una ruta /images/products/... o una URL HTTPS. Si la imagen falla, se muestra un respaldo.</Form.Text>
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-precio">Precio</Form.Label>
                                        <Form.Control
                                            id="producto-precio"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={productoForm.precio}
                                            onChange={event => setProductoForm({
                                                ...productoForm, precio: event.target.value
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-stock">Stock</Form.Label>
                                        <Form.Control
                                            id="producto-stock"
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={productoForm.stock}
                                            onChange={event => setProductoForm({
                                                ...productoForm, stock: event.target.value
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="producto-categoria">Categoría</Form.Label>
                                        <Form.Select
                                            id="producto-categoria"
                                            value={productoForm.categoriaId}
                                            onChange={event => setProductoForm({
                                                ...productoForm, categoriaId: event.target.value
                                            })}
                                            required
                                        >
                                            <option value="">Selecciona una categoría</option>
                                            {categorias.map(categoria => (
                                                <option key={categoria.id} value={categoria.id}>
                                                    {categoria.nombre}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                    <div className="admin-form-actions">
                                        <Button type="submit" disabled={guardando || categorias.length === 0}>
                                            {guardando ? 'Guardando...' : productoEditando ? 'Guardar cambios' : 'Crear producto'}
                                        </Button>
                                        {productoEditando && (
                                            <Button
                                                type="button"
                                                variant="outline-secondary"
                                                onClick={() => {
                                                    setProductoForm(nuevoProducto);
                                                    setProductoEditando(null);
                                                }}
                                            >
                                                Cancelar
                                            </Button>
                                        )}
                                    </div>
                                </Form>

                                <div className="admin-table-wrap">
                                    <Table responsive hover className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Producto</th>
                                                <th>Categoría</th>
                                                <th>Precio</th>
                                                <th>Stock</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {productos.map(producto => (
                                                <tr key={producto.id}>
                                                    <td>{producto.nombre}</td>
                                                    <td>{producto.categoriaNombre || 'Sin categoría'}</td>
                                                    <td>${Number(producto.precio).toLocaleString('es-CL')}</td>
                                                    <td>{producto.stock}</td>
                                                    <td className="admin-row-actions">
                                                        <Button
                                                            size="sm"
                                                            variant="outline-primary"
                                                            disabled={guardando}
                                                            onClick={() => editarProducto(producto)}
                                                        >
                                                            Editar
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline-danger"
                                                            disabled={guardando}
                                                            onClick={() => eliminarProducto(producto)}
                                                        >
                                                            Eliminar
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {productos.length === 0 && (
                                                <tr><td colSpan="5">No hay productos registrados.</td></tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </section>
                        </Tab>

                        <Tab eventKey="categorias" title="Categorías">
                            <section className="admin-panel">
                                <h2>{categoriaEditando ? 'Editar categoría' : 'Nueva categoría'}</h2>
                                <Form className="admin-form admin-form-category" onSubmit={guardarCategoria}>
                                    <Form.Group>
                                        <Form.Label htmlFor="categoria-nombre">Nombre de categoría</Form.Label>
                                        <Form.Control
                                            id="categoria-nombre"
                                            value={categoriaForm.nombre}
                                            onChange={event => setCategoriaForm({
                                                ...categoriaForm, nombre: event.target.value
                                            })}
                                            maxLength={80}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="categoria-descripcion">Descripción</Form.Label>
                                        <Form.Control
                                            id="categoria-descripcion"
                                            value={categoriaForm.descripcion}
                                            onChange={event => setCategoriaForm({
                                                ...categoriaForm, descripcion: event.target.value
                                            })}
                                            maxLength={255}
                                        />
                                    </Form.Group>
                                    <div className="admin-form-actions">
                                        <Button type="submit" disabled={guardando}>
                                            {guardando ? 'Guardando...' : categoriaEditando ? 'Guardar cambios' : 'Crear categoría'}
                                        </Button>
                                        {categoriaEditando && (
                                            <Button
                                                type="button"
                                                variant="outline-secondary"
                                                onClick={() => {
                                                    setCategoriaForm(nuevaCategoria);
                                                    setCategoriaEditando(null);
                                                }}
                                            >
                                                Cancelar
                                            </Button>
                                        )}
                                    </div>
                                </Form>

                                <div className="admin-table-wrap">
                                    <Table responsive hover className="admin-table">
                                        <thead>
                                            <tr><th>Categoría</th><th>Descripción</th><th>Acciones</th></tr>
                                        </thead>
                                        <tbody>
                                            {categorias.map(categoria => (
                                                <tr key={categoria.id}>
                                                    <td>{categoria.nombre}</td>
                                                    <td>{categoria.descripcion || '—'}</td>
                                                    <td className="admin-row-actions">
                                                        <Button
                                                            size="sm"
                                                            variant="outline-primary"
                                                            disabled={guardando}
                                                            onClick={() => editarCategoria(categoria)}
                                                        >
                                                            Editar
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline-danger"
                                                            disabled={guardando}
                                                            onClick={() => eliminarCategoria(categoria)}
                                                        >
                                                            Eliminar
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {categorias.length === 0 && (
                                                <tr><td colSpan="3">No hay categorías registradas.</td></tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </section>
                        </Tab>

                        <Tab eventKey="usuarios" title="Usuarios">
                            <section className="admin-panel">
                                <h2>Crear usuario</h2>
                                <p className="admin-help">
                                    La contraseña debe tener entre 12 y 72 caracteres. Se guarda protegida en el backend.
                                </p>
                                <Form className="admin-form admin-form-user" onSubmit={crearUsuario}>
                                    <Form.Group>
                                        <Form.Label htmlFor="usuario-nombre">Nombre de usuario</Form.Label>
                                        <Form.Control
                                            id="usuario-nombre"
                                            value={usuarioForm.username}
                                            onChange={event => setUsuarioForm({
                                                ...usuarioForm, username: event.target.value
                                            })}
                                            maxLength={50}
                                            autoComplete="off"
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="usuario-password">Contraseña inicial</Form.Label>
                                        <Form.Control
                                            id="usuario-password"
                                            type="password"
                                            value={usuarioForm.password}
                                            onChange={event => setUsuarioForm({
                                                ...usuarioForm, password: event.target.value
                                            })}
                                            minLength={12}
                                            maxLength={72}
                                            autoComplete="new-password"
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label htmlFor="usuario-rol">Rol</Form.Label>
                                        <Form.Select
                                            id="usuario-rol"
                                            value={usuarioForm.rol}
                                            onChange={event => setUsuarioForm({
                                                ...usuarioForm, rol: event.target.value
                                            })}
                                        >
                                            <option value="CLIENTE">Cliente</option>
                                            <option value="VENDEDOR">Vendedor</option>
                                        </Form.Select>
                                    </Form.Group>
                                    <div className="admin-form-actions">
                                        <Button type="submit" disabled={guardando}>
                                            {guardando ? 'Creando...' : 'Crear usuario'}
                                        </Button>
                                    </div>
                                </Form>

                                <div className="admin-table-wrap">
                                    <Table responsive hover className="admin-table">
                                        <thead>
                                            <tr><th>Usuario</th><th>Rol</th><th>Acciones</th></tr>
                                        </thead>
                                        <tbody>
                                            {usuarios.map(usuario => (
                                                <tr key={usuario.id}>
                                                    <td>{usuario.username}</td>
                                                    <td>
                                                        <Form.Select
                                                            aria-label={`Rol de ${usuario.username}`}
                                                            className="admin-role-select"
                                                            value={rolesUsuarios[usuario.id] || usuario.rol}
                                                            onChange={event => setRolesUsuarios({
                                                                ...rolesUsuarios,
                                                                [usuario.id]: event.target.value
                                                            })}
                                                            disabled={guardando
                                                                || usuario.username === usuarioActual
                                                                || usuario.rol === 'ADMIN'}
                                                        >
                                                            <option value="CLIENTE">Cliente</option>
                                                            <option value="VENDEDOR">Vendedor</option>
                                                            {usuario.rol === 'ADMIN' && (
                                                                <option value="ADMIN">Administrador</option>
                                                            )}
                                                        </Form.Select>
                                                        {usuario.username === usuarioActual && (
                                                            <small className="admin-help">
                                                                No puedes cambiar tu propio rol.
                                                            </small>
                                                        )}
                                                        {usuario.rol === 'ADMIN' && usuario.username !== usuarioActual && (
                                                            <small className="admin-help">
                                                                No se puede cambiar el rol de otra cuenta Admin.
                                                            </small>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <Button
                                                            size="sm"
                                                            variant="outline-primary"
                                                            disabled={guardando
                                                                || usuario.username === usuarioActual
                                                                || usuario.rol === 'ADMIN'
                                                                || rolesUsuarios[usuario.id] === usuario.rol}
                                                            onClick={() => actualizarRolUsuario(usuario)}
                                                        >
                                                            Guardar rol
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {usuarios.length === 0 && (
                                                <tr><td colSpan="3">No hay usuarios registrados.</td></tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </section>
                        </Tab>
                    </Tabs>
                )}
            </div>
        </main>
    );
}
