import api from './axios.js';

export const dashboardService = {
  // Obtener estadísticas del dashboard
  getEstadisticas: async () => {
    try {
      const response = await api.get('/dashboard/estadisticas');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener estadísticas' };
    }
  },

  // Obtener actividad reciente
  getActividadReciente: async () => {
    try {
      const response = await api.get('/dashboard/actividad');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener actividad reciente' };
    }
  },

  // Formatear moneda
  formatearMoneda: (monto) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  },

  // Formatear fecha
  formatearFecha: (fecha) => {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  // Formatear fecha con hora
  formatearFechaHora: (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};