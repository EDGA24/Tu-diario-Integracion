import dotenv from 'dotenv';
import app from "./app.js";
import mongoose from 'mongoose';
import { createRoles, createAdmin } from './libs/inicialSetup.js';

// Cargar variables de entorno
dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  throw new Error('❌ MONGO_URI no está definida en el archivo .env');
}

// Función para conectar a MongoDB con reintentos
const connectWithRetry = async (retries = 5, delay = 5000) => {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
      console.log('✅ Conectado a MongoDB Atlas');
      return true;
    } catch (error) {
      console.error(`❌ Intento ${i + 1}/${retries} - Error al conectar a MongoDB:`, error.message);
      if (i < retries - 1) {
        console.log(`⏳ Reintentando en ${delay / 1000} segundos...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw new Error('No se pudo conectar a MongoDB después de varios intentos');
};

// Iniciar el servidor
const startServer = async () => {
  try {
    // Conectar a MongoDB
    await connectWithRetry();

    // Crear los roles iniciales
    await createRoles();

    // Crear administrador por defecto
    await createAdmin();

    // Iniciar servidor Express
    const server = app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
      console.log(`📝 Endpoints disponibles:`);
      console.log(`   POST /api/auth/signin - Login`);
      console.log(`   GET  /api/auth/verify - Verificar token`);
      console.log(`   GET  /api/health - Estado del servidor`);
    });

    // Manejo de cierre graceful
    const gracefulShutdown = (signal) => {
      console.log(`\n📴 ${signal} recibido. Cerrando servidor...`);
      
      server.close(async () => {
        console.log('✅ Servidor HTTP cerrado');
        
        try {
          await mongoose.connection.close();
          console.log('✅ Conexión MongoDB cerrada');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error al cerrar MongoDB:', error);
          process.exit(1);
        }
      });

      // Forzar cierre después de 10 segundos
      setTimeout(() => {
        console.error('⚠️ Forzando cierre del servidor');
        process.exit(1);
      }, 10000);
    };

    // Escuchar señales de terminación
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Manejo de errores no capturados
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Promesa rechazada no manejada:', promise, 'razón:', reason);
    });

    process.on('uncaughtException', (error) => {
      console.error('❌ Excepción no capturada:', error);
      gracefulShutdown('uncaughtException');
    });

  } catch (error) {
    console.error('❌ Error fatal al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Iniciar
startServer();