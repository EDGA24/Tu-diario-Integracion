import express from 'express';
import cors from 'cors';
import authRoutes from "./routes/auth.routes.js"
import clienteRoutes from "./routes/cliente.routes.js"
import prestamoRoutes from "./routes/prestamo.routes.js";
import pagoRoutes from "./routes/pago.routes.js";
import trabajadorRoutes from "./routes/trabajador.routes.js"
import dashboardRoutes from "./routes/dashboard.routes.js"
import moratorioRoutes from "./routes/moratorio.routes.js"
import tarjetaPagoRoutes from "./routes/tarjetaPago.routes.js"
import pagosDiariosRoutes from "./routes/pagosDiarios.routes.js"
import CajaRoutes from "./routes/caja.routes.js"
import SistemaRoutes from "./routes/sistema.routes.js"

const app = express(); 

// Configuración de CORS más permisiva para Electron
app.use(cors({
  origin: '*', // Permitir todos los orígenes (necesario para Electron)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-access-token'],
  credentials: true
}));

// Middlewares
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging middleware (opcional, útil para debugging)
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path}`);
  next();
});

// Rutas principales
app.use("/api/auth", authRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/prestamos", prestamoRoutes);
app.use("/api/pagos", pagoRoutes);
app.use("/api/trabajadores", trabajadorRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/moratorios', moratorioRoutes);
app.use('/api/tarjetas-pago', tarjetaPagoRoutes);
app.use('/api/pagos-diarios', pagosDiariosRoutes);
app.use('/api/caja', CajaRoutes);
app.use('/api/sistema', SistemaRoutes);

// Ruta de salud del servidor
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend funcionando correctamente',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Backend funcionando',
    version: '1.0.0'
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Ruta no encontrada',
    path: req.path
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(err.status || 500).json({ 
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

export default app;