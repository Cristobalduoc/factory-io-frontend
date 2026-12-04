//import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import ProductoList from './pages/ProductoList.js';
import Login from './pages/Login.js';
import Registro from './pages/Registro.js';
import {
  BlogPage,
  ContactoPage,
  FaqPage,
  NosotrosPage,
  PoliticasPage
} from './pages/ContentPages.js';
import PedidoHistory from './pages/PedidoHistory.js';
import AdminManagement from './pages/AdminManagement.js';
import Inventario from './pages/Inventario.js';
import StoreNavBar from './components/NavBar.js';
import SiteFooter from './components/SiteFooter.js';
import ProtectedRoute from './components/ProtectedRoute.js';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div>
          <StoreNavBar />
          <Routes>
            <Route path="/" element={<ProductoList />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/nosotros" element={<NosotrosPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/contacto" element={<ContactoPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/politicas" element={<PoliticasPage />} />
            <Route element={<ProtectedRoute roles={['CLIENTE', 'ADMIN', 'VENDEDOR']} />}>
              <Route path="/pedidos" element={<PedidoHistory />} />
            </Route>
            <Route element={<ProtectedRoute roles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminManagement />} />
            </Route>
            <Route element={<ProtectedRoute roles={['VENDEDOR']} />}>
              <Route path="/inventario" element={<Inventario />} />
            </Route>
          </Routes>
          <SiteFooter />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
