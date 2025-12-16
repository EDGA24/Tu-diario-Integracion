import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'; // ← CAMBIO AQUÍ
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LoginPage from './components/pages/LoginPage';
import DashboardPage from './components/pages/DashboardPage';
import ClientesPage from './components/pages/ClientesPage';
import NuevoClientePage from './components/pages/NuevoClientePage';
import TrabajadoresPage from './components/pages/TrabajadoresPage';
import NuevoTrabajadorPage from './components/pages/NuevoTrabajadorPage';
import PrestamosPage from './components/pages/PrestamosPage';
import NuevoPrestamoPage from './components/pages/NuevoPrestamoPage';
import PagosPage from './components/pages/PagosPage';
import HistorialClientesPage from './components/pages/HistorialClientesPage';
import MoratoriosPage from './components/pages/MoratoriosPage';
import TarjetasPagoPage from './components/pages/TarjetasPagoPage';
import CajaPage from './components/pages/CajaPage';
import DashboardTrabajador from './components/pages/DashboardTrabajador';
import RecoleccionTrabajadorPage from './components/pages/RecoleccionTrabajadorPage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1e3c72',
    },
    secondary: {
      main: '#2a5298',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// Componente para verificar si el usuario está autenticado
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  // Si no hay token o usuario, redirigir al login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Componente para redirigir usuarios ya logueados
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  // Si ya está logueado, redirigir al dashboard
  if (token && user) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() { 
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Ruta pública de login */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } 
          />
          
          {/* Rutas protegidas */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/clientes" 
            element={
              <ProtectedRoute>
                <ClientesPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/clientes/nuevo" 
            element={
              <ProtectedRoute>
                <NuevoClientePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/clientes/historial" 
            element={
              <ProtectedRoute>
                <HistorialClientesPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/trabajadores" 
            element={
              <ProtectedRoute>
                <TrabajadoresPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/trabajadores/nuevo" 
            element={
              <ProtectedRoute>
                <NuevoTrabajadorPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/prestamos" 
            element={
              <ProtectedRoute>
                <PrestamosPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/prestamos/nuevo" 
            element={
              <ProtectedRoute>
                <NuevoPrestamoPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/pagos" 
            element={
              <ProtectedRoute>
                <PagosPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/moratorios" 
            element={
              <ProtectedRoute>
                <MoratoriosPage />
              </ProtectedRoute>
            } 
          />          

           <Route 
            path="/caja" 
            element={
              <ProtectedRoute>
                <CajaPage />
              </ProtectedRoute>
            } 
          />   
          
           <Route 
            path="/DashTrabajador" 
            element={
              <ProtectedRoute>
                <DashboardTrabajador />
              </ProtectedRoute>
            } 
          />   
                    <Route 
            path="/recoleccion-trabajador" 
            element={
              <ProtectedRoute>
                <RecoleccionTrabajadorPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/reportes/tarjetas-pago" 
            element={
              <ProtectedRoute>
                <TarjetasPagoPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/reportes/generales" 
            element={
              <ProtectedRoute>
                <div>Reportes Generales - En desarrollo</div>
              </ProtectedRoute>
            } 
          />

          {/* Ruta raíz - redirige según el estado de autenticación */}
          <Route 
            path="/" 
            element={
              localStorage.getItem('token') && localStorage.getItem('user') 
                ? <Navigate to="/dashboard" replace />
                : <Navigate to="/login" replace />
            } 
          />
          
          {/* Ruta catch-all para URLs no encontradas */}
          <Route 
            path="*" 
            element={
              localStorage.getItem('token') && localStorage.getItem('user')
                ? <Navigate to="/dashboard" replace />
                : <Navigate to="/login" replace />
            } 
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;