import api from './axios.js';
export const clienteService = {
  // Métodos existentes
  async getClientes() {
    try {
      const response = await api.get('/clientes');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener clientes' };
    }
  },

  async getClienteById(id) {
    try {
      const response = await api.get(`/clientes/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener cliente' };
    }
  },

  async createCliente(clienteData) {
    try {
      const response = await api.post('/clientes', clienteData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al crear cliente' };
    }
  },

  async updateCliente(id, clienteData) {
    try {
      const response = await api.put(`/clientes/${id}`, clienteData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al actualizar cliente' };
    }
  },

  async deleteCliente(id) {
    try {
      const response = await api.delete(`/clientes/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al eliminar cliente' };
    }
  },

  async asignarTrabajador(id, trabajadorId) {
    try {
      const response = await api.patch(`/clientes/${id}/asignar-trabajador`, {
        trabajadorId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al asignar trabajador' };
    }
  },

  // NUEVOS MÉTODOS PARA HISTORIAL Y BÚSQUEDA

  // Buscar clientes por nombre, teléfono o ID
  async buscarClientes(termino) {
    try {
      const response = await api.get(`/clientes/buscar/clientes`, {
        params: { q: termino }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al buscar clientes' };
    }
  },

  // Obtener historial completo del cliente
  async getHistorialCliente(id) {
    try {
      const response = await api.get(`/clientes/${id}/historial`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener historial del cliente' };
    }
  },

  // Obtener resumen rápido del cliente
  async getResumenCliente(id) {
    try {
      const response = await api.get(`/clientes/${id}/resumen`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener resumen del cliente' };
    }
  },

  // Métodos utilitarios

  // Formatear moneda
  formatearMoneda(monto) {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  },

  // Formatear fecha
  formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  },

  // Formatear fecha y hora
  formatearFechaHora(fecha) {
    return new Date(fecha).toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Obtener color por estado de préstamo
  getColorEstadoPrestamo(status) {
    const colores = {
      'activo': 'primary',
      'pagado': 'success',
      'moroso': 'error',
      'renovado': 'warning',
      'cancelado': 'default'
    };
    return colores[status] || 'default';
  },

  // Obtener color por estado de pago
  getColorEstadoPago(estadoPago, pagado) {
    if (pagado || estadoPago === 'completo') return 'success';
    if (estadoPago === 'parcial') return 'warning';
    return 'error';
  },

  // Calcular días de atraso
  calcularDiasAtraso(fechaVencimiento) {
    const hoy = new Date();
    const vencimiento = new Date(fechaVencimiento);
    const diferencia = hoy - vencimiento;
    return Math.max(0, Math.floor(diferencia / (1000 * 60 * 60 * 24)));
  },

  // Validar si está vencido
  estaVencido(fechaVencimiento, pagado) {
    if (pagado) return false;
    return new Date() > new Date(fechaVencimiento);
  }
};