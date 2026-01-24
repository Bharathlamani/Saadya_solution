/**
 * Main Application Component
 * 
 * This is the root component that sets up routing
 * and includes global components like ChatBot and Toaster
 */

import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

// Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import UserProjects from './pages/UserProjects';
import ProjectDetail from './pages/ProjectDetail';
import TwoFASetup from './pages/TwoFASetup';
import TwoFALogin from './pages/TwoFALogin';

// Components
import Navbar from './components/Navbar';
import ContactHeader from './components/ContactHeader';
import ChatBot from './components/ChatBot';
import { Toaster } from '@/components/ui/sonner';

// Styles
import './App.css';
import './styles/global.css';

function AppContent() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/admin/dashboard' || location.pathname === '/admin' || location.pathname === '/admin/login' || location.pathname === '/admin/2fa-login' || location.pathname === '/admin/2fa-setup' || location.pathname === '/projects' || location.pathname.startsWith('/project/');

  return (
    <div className="App">
      {!hideNavbar && <ContactHeader />}
      {!hideNavbar && <Navbar />}
      <main className={hideNavbar ? "" : "pt-[96px]"}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/payment-success" element={<PaymentSuccessPage />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/2fa-login" element={<TwoFALogin />} />
          <Route path="/admin/2fa-setup" element={<TwoFASetup />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/projects" element={<UserProjects />} />
          <Route path="/project/:projectId" element={<ProjectDetail />} />
        </Routes>
      </main>
      {!hideNavbar && <ChatBot />}
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
