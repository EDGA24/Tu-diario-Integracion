import api from './axios.js';

export const trabajadorService = {
  // Obtener todos los trabajadores
  getTrabajadores: async () => {
    try {
      const response = await api.get('/trabajadores');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener trabajadores' };
    }
  },

  // Obtener dashboard del trabajador
getDashboardTrabajador: async (trabajadorId, fechaInicio = null, fechaFin = null) => {
  try {
    const params = {};
    if (fechaInicio) params.fechaInicio = fechaInicio;
    if (fechaFin) params.fechaFin = fechaFin;
    
    const response = await api.get(`/trabajadores/${trabajadorId}/dashboard`, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Error al obtener dashboard del trabajador' };
  }
},

// Obtener pagos recolectados
getPagosRecolectados: async (trabajadorId, fechaInicio = null, fechaFin = null, limite = 50) => {
  try {
    const params = { limite };
    if (fechaInicio) params.fechaInicio = fechaInicio;
    if (fechaFin) params.fechaFin = fechaFin;
    
    const response = await api.get(`/trabajadores/${trabajadorId}/pagos-recolectados`, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Error al obtener pagos recolectados' };
  }
},

  // Obtener trabajador por ID
  getTrabajadorById: async (id) => {
    try {
      const response = await api.get(`/trabajadores/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener trabajador' };
    }
  },

  // Crear nuevo trabajador
  createTrabajador: async (trabajadorData) => {
    try {
      const response = await api.post('/trabajadores', trabajadorData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al crear trabajador' };
    }
  },

  // Actualizar trabajador
  updateTrabajador: async (id, trabajadorData) => {
    try {
      const response = await api.put(`/trabajadores/${id}`, trabajadorData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al actualizar trabajador' };
    }
  },
  
  // ✅ NUEVA FUNCIÓN: Eliminar trabajador permanentemente (hard delete)
  permanentDeleteTrabajador: async (id) => {
    try {
      const response = await api.post(`/trabajadores/${id}/permanent-delete`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al eliminar trabajador permanentemente' };
    }
  },

  // Desactivar trabajador
  deleteTrabajador: async (id) => {
    try {
      const response = await api.delete(`/trabajadores/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al desactivar trabajador' };
    }
  },

  // Obtener clientes asignados a un trabajador
  getClientesAsignados: async (trabajadorId) => {
    try {
      const response = await api.get(`/trabajadores/${trabajadorId}/clientes`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener clientes asignados' };
    }
  },

  // Obtener estadísticas del trabajador
  getEstadisticas: async (trabajadorId) => {
    try {
      const response = await api.get(`/trabajadores/${trabajadorId}/estadisticas`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener estadísticas' };
    }
  }
};