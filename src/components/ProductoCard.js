import { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Modal from 'react-bootstrap/Modal';

function ProductoCard({ producto, agregar }) {
  const [imagenFallida, setImagenFallida] = useState(false);
  const [detallesAbiertos, setDetallesAbiertos] = useState(false);
  const categoria = producto.categoriaNombre || 'Hardware';
  const marcaVisual = categoria === 'Procesadores'
    ? 'CPU'
    : categoria === 'Pantallas'
      ? '4K'
      : categoria.slice(0, 3).toUpperCase();
  const sinStock = producto.stock <= 0;
  const descripcion = producto.descripcion || 'Componente seleccionado para tu próximo setup.';
  const precio = `$${Number(producto.precio).toLocaleString('es-CL')}`;

  useEffect(() => {
    setImagenFallida(false);
  }, [producto.imagenUrl]);

  const abrirDetalles = () => setDetallesAbiertos(true);

  return (
    <>
      <Card className="product-card h-100">
        <div className={`product-art${producto.imagenUrl && !imagenFallida ? ' has-image' : ''}`}>
          {producto.imagenUrl && !imagenFallida ? (
            <img
              className="product-image"
              src={producto.imagenUrl}
              alt={`${producto.nombre} (imagen referencial)`}
              onError={() => setImagenFallida(true)}
            />
          ) : (
            <div className="product-art-placeholder" aria-hidden="true">
              <span className="product-art-ring" />
              <span className="product-art-mark">{marcaVisual}</span>
              <span className="product-art-caption">FACTORY COMPONENTS</span>
            </div>
          )}
          <div className="product-hover-details" aria-hidden="true">
            <span className="product-hover-label">Vista rápida</span>
            <strong>{producto.nombre}</strong>
            <span>{descripcion}</span>
            <span>{sinStock ? 'Agotado' : `${producto.stock} disponibles`}</span>
          </div>
          <button
            type="button"
            className="product-details-trigger"
            onClick={abrirDetalles}
            aria-label={`Ver detalles de ${producto.nombre}`}
            aria-haspopup="dialog"
          >
            <span>Ver detalles</span>
          </button>
        </div>
        <Card.Body className="product-card-body">
          <span className="product-category">{categoria}</span>
          <Card.Title className="product-title">{producto.nombre}</Card.Title>
          <Card.Text className="product-description">
            {descripcion}
          </Card.Text>
          <div className="product-meta">
            <div>
              <span className="product-price-label">Precio</span>
              <strong className="product-price">{precio}</strong>
            </div>
            <span className={`stock-indicator${sinStock ? ' out-of-stock' : ''}`}>
              {sinStock ? 'Agotado' : `${producto.stock} disponibles`}
            </span>
          </div>
          <Button
            variant="primary"
            className="add-to-cart-button"
            onClick={() => agregar(producto)}
            disabled={sinStock}
          >
            {sinStock ? 'Sin stock' : 'Agregar al carrito'}
          </Button>
        </Card.Body>
      </Card>

      <Modal
        show={detallesAbiertos}
        onHide={() => setDetallesAbiertos(false)}
        centered
        size="lg"
        aria-labelledby={`product-details-title-${producto.id}`}
      >
        <Modal.Header closeButton>
          <Modal.Title id={`product-details-title-${producto.id}`}>
            {producto.nombre}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="product-details-modal">
          <div className="product-details-modal-image">
            {producto.imagenUrl && !imagenFallida ? (
              <img
                src={producto.imagenUrl}
                alt={`${producto.nombre} (imagen referencial)`}
              />
            ) : (
              <div className="product-art-placeholder" aria-hidden="true">
                <span className="product-art-ring" />
                <span className="product-art-mark">{marcaVisual}</span>
                <span className="product-art-caption">FACTORY COMPONENTS</span>
              </div>
            )}
          </div>
          <div className="product-details-modal-info">
            <span className="product-category">{categoria}</span>
            <p className="product-details-description">{descripcion}</p>
            <div className="product-details-facts">
              <div>
                <span>Precio</span>
                <strong>{precio}</strong>
              </div>
              <div>
                <span>Disponibilidad</span>
                <strong>{sinStock ? 'Agotado' : `${producto.stock} disponibles`}</strong>
              </div>
            </div>
            <small className="product-details-note">Imagen referencial del componente.</small>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setDetallesAbiertos(false)}
          >
            Cerrar
          </Button>
          <Button
            variant="primary"
            className="add-to-cart-button product-details-add-button"
            onClick={() => {
              agregar(producto);
              setDetallesAbiertos(false);
            }}
            disabled={sinStock}
          >
            {sinStock ? 'Sin stock' : 'Agregar al carrito'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ProductoCard;
