import axios from 'axios';

// Detectar si estamos en Electron
const isElectron = () => {
  return !!(window && window.process && window.process.type);
};

// Obtener la URL base según el entorno
const getBaseURL = () => {
  // En Electron o producción, siempre usar localhost:3000
  if (isElectron()) {
    return 'http://localhost:3000/api';
  }
  
  // En desarrollo web, usar localhost:3000
  return 'http://localhost:3000/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// ✅ INTERCEPTOR PARA AGREGAR TOKEN DE AUTENTICACIÓN
api.interceptors.request.use(
  (config) => {
    // Agregar token si existe en localStorage
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-access-token'] = token;
      // o config.headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`🔍 Petición: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    if (config.responseType) {
      console.log(`📄 Response Type: ${config.responseType}`);
    }
    return config;
  },
  (error) => {
    console.error('❌ Error en request:', error);
    return Promise.reject(error);
  }
);

// ✅ INTERCEPTOR PARA MANEJAR RESPUESTAS Y ERRORES
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Respuesta: ${response.status} - Type: ${response.headers['content-type']}`);
    if (response.config.responseType === 'blob') {
      console.log(`📄 Blob size: ${response.data.size} bytes`);
    }
    return response;
  },
  (error) => {
    console.error('❌ Error:', error.response?.status, error.config?.url);
    
    // Manejar diferentes tipos de errores
    if (error.response) {
      // El servidor respondió con un código de estado fuera del rango 2xx
      const status = error.response.status;
      const url = error.config?.url;
      
      switch (status) {
        case 401:
          console.error('❌ No autorizado - Token inválido o expirado');
          // Opcional: Limpiar token y redirigir al login
          // localStorage.removeItem('token');
          // window.location.href = '/login';
          break;
        case 403:
          console.error('❌ Prohibido - No tienes permisos para esta acción');
          break;
        case 404:
          console.error(`❌ No encontrado - ${url}`);
          break;
        case 500:
          console.error('❌ Error interno del servidor');
          break;
        default:
          console.error(`❌ Error ${status} en ${url}`);
      }
    } else if (error.request) {
      // La petición fue hecha pero no se recibió respuesta
      console.error('❌ No se recibió respuesta del servidor');
      console.error('⚠️ Verifica que el backend esté corriendo en el puerto 3000');
    } else {
      // Algo pasó al configurar la petición
      console.error('❌ Error al configurar la petición:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// ✅ FUNCIÓN HELPER PARA VERIFICAR CONEXIÓN CON EL BACKEND
export const checkBackendConnection = async () => {
  try {
    const response = await api.get('/health');
    console.log('✅ Backend conectado:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Backend no disponible:', error.message);
    return false;
  }
};

// ✅ FUNCIÓN HELPER PARA VERIFICAR AUTENTICACIÓN
export const checkAuth = () => {
  const token = localStorage.getItem('token');
  return !!token;
};

export default api;