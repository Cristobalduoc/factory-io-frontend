import { Link } from 'react-router-dom';

export default function AuthLayout({ eyebrow, title, description, children }) {
    return (
        <main className="auth-page">
            <div className="auth-layout">
                <section className="auth-showcase">
                    <Link to="/" className="auth-brand" aria-label="Factory.io, ir a la tienda">
                        <span className="brand-mark" aria-hidden="true">F</span>
                        <span>factory<span className="brand-accent">.io</span></span>
                    </Link>
                    <div className="auth-showcase-copy">
                        <span className="auth-showcase-eyebrow">HARDWARE PARA LO QUE VIENE</span>
                        <h2>Tu próximo upgrade <span>empieza aquí.</span></h2>
                        <p>
                            Explora componentes, encuentra lo que necesitas y sigue tus pedidos
                            desde un solo lugar.
                        </p>
                        <div className="auth-category-pills" aria-label="Categorías de la tienda">
                            <span>GPU</span>
                            <span>Procesadores</span>
                            <span>Monitores</span>
                        </div>
                    </div>
                    <span className="auth-showcase-foot">FACTORY.IO · COMPONENTES Y TECNOLOGÍA</span>
                    <span className="auth-orbit auth-orbit-one" aria-hidden="true" />
                    <span className="auth-orbit auth-orbit-two" aria-hidden="true" />
                </section>
                <section className="auth-panel" aria-labelledby="auth-title">
                    <div className="auth-panel-heading">
                        <span className="auth-eyebrow">{eyebrow}</span>
                        <h1 id="auth-title">{title}</h1>
                        <p>{description}</p>
                    </div>
                    {children}
                </section>
            </div>
        </main>
    );
}
