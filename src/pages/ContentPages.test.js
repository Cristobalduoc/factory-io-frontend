import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
    BlogPage,
    ContactoPage,
    FaqPage,
    NosotrosPage,
    PoliticasPage
} from './ContentPages';

function renderPage(Page) {
    return render(
        <MemoryRouter>
            <Page />
        </MemoryRouter>
    );
}

test('página Nosotros presenta misión y visión', () => {
    renderPage(NosotrosPage);

    expect(screen.getByRole('heading', { name: 'Nuestra misión' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nuestra visión' })).toBeInTheDocument();
    expect(screen.queryByText(/proyecto académico/i)).not.toBeInTheDocument();
});

test('blog muestra consejos originales de hardware', () => {
    renderPage(BlogPage);

    expect(screen.getByRole('heading', {
        name: 'Cómo elegir una GPU sin comprar a ciegas'
    })).toBeInTheDocument();
    expect(screen.getByRole('heading', {
        name: 'Procesador y placa madre: revisa esto primero'
    })).toBeInTheDocument();
});

test('FAQ explica seguimiento de pedidos y registro', () => {
    renderPage(FaqPage);

    expect(screen.getByRole('button', { name: '¿Dónde puedo ver mis pedidos?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Cómo creo una cuenta?' })).toBeInTheDocument();
});

test('políticas explica que los pagos en línea aún no están disponibles', () => {
    renderPage(PoliticasPage);

    expect(screen.getByText(/pagos en línea aún no están habilitados/i)).toBeInTheDocument();
});

test('contacto dirige al centro de ayuda y al seguimiento de pedidos', () => {
    renderPage(ContactoPage);

    expect(screen.getByRole('link', { name: /Ir a preguntas frecuentes/ })).toHaveAttribute('href', '/faq');
    expect(screen.getByRole('link', { name: /Ver mis pedidos/ })).toHaveAttribute('href', '/pedidos');
});
