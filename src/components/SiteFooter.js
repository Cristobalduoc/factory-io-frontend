import { Link } from 'react-router-dom';

const enlacesExplorar = [
    { to: '/', label: 'Tienda' },
    { to: '/blog', label: 'Blog' },
    { to: '/nosotros', label: 'Nosotros' }
];

const enlacesAyuda = [
    { to: '/contacto', label: 'Contacto' },
    { to: '/faq', label: 'Preguntas frecuentes' },
    { to: '/politicas', label: 'Políticas' }
];

function FooterLinks({ title, links }) {
    return (
        <div className="footer-link-column">
            <h2>{title}</h2>
            {links.map((link) => (
                <Link key={link.to} to={link.to}>{link.label}</Link>
            ))}
        </div>
    );
}

export default function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="footer-shell">
                <div className="footer-main">
                    <div className="footer-brand-column">
                        <Link to="/" className="footer-brand">
                            <span className="brand-mark" aria-hidden="true">F</span>
                            <span>factory<span className="brand-accent">.io</span></span>
                        </Link>
                        <p>
                            Componentes de calidad para que armes un equipo a tu medida.
                        </p>
                        <div className="footer-socials" aria-label="Redes sociales">
                            <span title="Instagram">ig</span>
                            <span title="TikTok">tk</span>
                            <span title="YouTube">yt</span>
                        </div>
                    </div>
                    <FooterLinks title="Explora" links={enlacesExplorar} />
                    <FooterLinks title="Ayuda" links={enlacesAyuda} />
                    <div className="footer-contact-column">
                        <h2>Atención al cliente</h2>
                        <Link to="/contacto">Centro de ayuda</Link>
                        <Link to="/pedidos">Seguimiento de pedidos</Link>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} Factory.io</span>
                    <span>Precios en CLP · Pagos en línea aún no disponibles.</span>
                </div>
            </div>
        </footer>
    );
}
