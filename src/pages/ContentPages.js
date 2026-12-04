import { Accordion, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function PageHero({ eyebrow, title, description }) {
    return (
        <header className="content-hero">
            <span className="content-eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
        </header>
    );
}

export function NosotrosPage() {
    return (
        <main className="content-page">
            <div className="content-shell">
                <PageHero
                    eyebrow="QUIÉNES SOMOS"
                    title="Tu próxima actualización empieza aquí."
                    description="En Factory.io reunimos componentes para PC y herramientas para que armes tu equipo con confianza."
                />
                <section className="about-intro">
                    <span className="section-eyebrow">NUESTRA IDEA</span>
                    <p>
                        Creemos que elegir hardware debería ser sencillo. Por eso organizamos cada
                        componente para que encuentres lo que necesitas y tomes una buena decisión.
                    </p>
                </section>
                <section className="about-values-grid" aria-label="Misión, visión y valores">
                    <article className="content-info-card">
                        <span className="info-card-number">01</span>
                        <h2>Nuestra misión</h2>
                        <p>
                            Ofrecer componentes para PC con información clara para que cada persona
                            pueda elegir, armar y mejorar su equipo.
                        </p>
                    </article>
                    <article className="content-info-card content-info-card-accent">
                        <span className="info-card-number">02</span>
                        <h2>Nuestra visión</h2>
                        <p>
                            Hacer que actualizar un computador sea una experiencia simple, accesible
                            e inspiradora.
                        </p>
                    </article>
                    <article className="content-info-card">
                        <span className="info-card-number">03</span>
                        <h2>Lo que nos mueve</h2>
                        <p>
                            Curiosidad, innovación y una pasión compartida por el hardware y sus
                            posibilidades.
                        </p>
                    </article>
                </section>
            </div>
        </main>
    );
}

const articulos = [
    {
        categoria: 'Guía de compra',
        tiempo: '4 min',
        titulo: 'Cómo elegir una GPU sin comprar a ciegas',
        resumen: 'Parte por la resolución y los juegos o programas que usas. Después revisa el espacio disponible en tu gabinete y la capacidad de tu fuente de poder.'
    },
    {
        categoria: 'Compatibilidad',
        tiempo: '3 min',
        titulo: 'Procesador y placa madre: revisa esto primero',
        resumen: 'El socket, el chipset y la versión de BIOS determinan si dos componentes trabajarán juntos. Comprueba esos datos antes de armar tu lista.'
    },
    {
        categoria: 'Pantallas',
        tiempo: '5 min',
        titulo: 'Resolución, panel y Hz: entiende tu monitor',
        resumen: 'La resolución define el nivel de detalle, los Hz la fluidez y el tipo de panel influye en color y contraste. El mejor equilibrio depende de tu uso.'
    }
];

export function BlogPage() {
    return (
        <main className="content-page">
            <div className="content-shell">
                <PageHero
                    eyebrow="EL BLOG FACTORY"
                    title="Ideas para tu próximo upgrade."
                    description="Consejos simples para elegir componentes y sacar más provecho a tu configuración."
                />
                <section className="blog-grid" aria-label="Artículos del blog">
                    {articulos.map((articulo, index) => (
                        <article className="blog-card" key={articulo.titulo}>
                            <div className={`blog-card-art blog-card-art-${index + 1}`}>
                                <span aria-hidden="true">F.</span>
                                <Badge>{articulo.categoria}</Badge>
                            </div>
                            <div className="blog-card-content">
                                <span className="blog-read-time">LECTURA · {articulo.tiempo}</span>
                                <h2>{articulo.titulo}</h2>
                                <p>{articulo.resumen}</p>
                                <span className="blog-read-more">Consejo Factory.io <span aria-hidden="true">↗</span></span>
                            </div>
                        </article>
                    ))}
                </section>
            </div>
        </main>
    );
}

export function FaqPage() {
    return (
        <main className="content-page">
            <div className="content-shell content-shell-narrow">
                <PageHero
                    eyebrow="CENTRO DE AYUDA"
                    title="Preguntas frecuentes."
                    description="Resuelve tus dudas sobre productos, cuentas y seguimiento de pedidos."
                />
                <Accordion className="faq-accordion" defaultActiveKey="0">
                    <Accordion.Item eventKey="0">
                        <Accordion.Header>¿Cómo hago una compra?</Accordion.Header>
                        <Accordion.Body>
                            Agrega productos al carrito, revisa las cantidades y confirma tu pedido.
                            El sistema valida la disponibilidad y lo registra en tu cuenta.
                        </Accordion.Body>
                    </Accordion.Item>
                    <Accordion.Item eventKey="1">
                        <Accordion.Header>¿Se realiza un pago real?</Accordion.Header>
                        <Accordion.Body>
                            Los pagos en línea aún no están disponibles. No ingreses datos de tarjetas
                            ni información financiera en el sitio.
                        </Accordion.Body>
                    </Accordion.Item>
                    <Accordion.Item eventKey="2">
                        <Accordion.Header>¿Dónde puedo ver mis pedidos?</Accordion.Header>
                        <Accordion.Body>
                            Inicia sesión con tu cuenta Cliente y entra a <strong>Mis pedidos</strong>.
                            Ahí puedes revisar solo tus compras y el estado de cada una.
                        </Accordion.Body>
                    </Accordion.Item>
                    <Accordion.Item eventKey="3">
                        <Accordion.Header>¿Qué significan los estados del pedido?</Accordion.Header>
                        <Accordion.Body>
                            El equipo actualiza el estado desde recibido hasta entregado para que puedas
                            consultar en qué etapa se encuentra tu pedido.
                        </Accordion.Body>
                    </Accordion.Item>
                    <Accordion.Item eventKey="4">
                        <Accordion.Header>¿Cómo creo una cuenta?</Accordion.Header>
                        <Accordion.Body>
                            Usa <Link to="/registro">Crear cuenta</Link>. El registro público crea una
                            cuenta Cliente; las cuentas de Vendedor y Administrador son gestionadas por
                            el equipo.
                        </Accordion.Body>
                    </Accordion.Item>
                </Accordion>
            </div>
        </main>
    );
}

export function PoliticasPage() {
    return (
        <main className="content-page">
            <div className="content-shell content-shell-narrow">
                <PageHero
                    eyebrow="INFORMACIÓN DEL SITIO"
                    title="Políticas de compra y privacidad."
                    description="Conoce cómo gestionamos los pedidos, la disponibilidad y la información de tu cuenta."
                />
                <section className="policy-list">
                    <article className="policy-card">
                        <h2>Pedidos y disponibilidad</h2>
                        <p>
                            La disponibilidad se valida al registrar cada pedido. Los precios se muestran
                            en pesos chilenos y el stock puede cambiar según las ventas.
                        </p>
                    </article>
                    <article className="policy-card">
                        <h2>Pagos y seguimiento</h2>
                        <p>
                            Los pagos en línea aún no están habilitados. El estado de tu pedido se actualiza
                            desde la tienda; por ahora no se entrega seguimiento externo de transportistas.
                        </p>
                    </article>
                    <article className="policy-card">
                        <h2>Tu cuenta y privacidad</h2>
                        <p>
                            Guardamos tu nombre de usuario y una contraseña protegida para autenticarte.
                            No solicitamos datos de tarjetas ni información financiera.
                        </p>
                    </article>
                    <article className="policy-card">
                        <h2>Sesión y carrito</h2>
                        <p>
                            El carrito se mantiene en tu navegador. Cierra sesión al terminar de usar tu
                            cuenta, especialmente si compartes el dispositivo.
                        </p>
                    </article>
                </section>
            </div>
        </main>
    );
}

export function ContactoPage() {
    return (
        <main className="content-page">
            <div className="content-shell">
                <PageHero
                    eyebrow="CENTRO DE AYUDA"
                    title="¿Cómo podemos ayudarte?"
                    description="Encuentra respuestas y gestiona tus compras desde Factory.io."
                />
                <section className="contact-grid">
                    <div className="contact-info-stack">
                        <article className="contact-info-card">
                            <span className="contact-icon" aria-hidden="true">01</span>
                            <div>
                                <span className="contact-label">PEDIDOS</span>
                                <h2>Revisa el estado de tu pedido</h2>
                                <p>Consulta el historial y las actualizaciones de tus compras desde tu cuenta.</p>
                                <Link to="/pedidos">Ver mis pedidos <span aria-hidden="true">→</span></Link>
                            </div>
                        </article>
                        <article className="contact-info-card">
                            <span className="contact-icon" aria-hidden="true">02</span>
                            <div>
                                <span className="contact-label">PRODUCTOS Y COMPRAS</span>
                                <h2>¿Tienes dudas antes de comprar?</h2>
                                <p>Encuentra información sobre disponibilidad, cuentas y pedidos en nuestro centro de ayuda.</p>
                                <Link to="/faq">Ir a preguntas frecuentes <span aria-hidden="true">→</span></Link>
                            </div>
                        </article>
                    </div>
                    <aside className="contact-support-panel">
                        <span className="contact-support-mark" aria-hidden="true">F</span>
                        <span className="contact-label">AYUDA FACTORY.IO</span>
                        <h2>Todo lo que necesitas, en un solo lugar.</h2>
                        <p>Accede a tu cuenta para consultar tus pedidos o explora nuestra guía de ayuda.</p>
                        <Link to="/login">Acceder a mi cuenta <span aria-hidden="true">→</span></Link>
                    </aside>
                </section>
            </div>
        </main>
    );
}
