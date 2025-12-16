import api from './axios.js'; // Tu archivo axios existente

export const moratorioService = {
  // Obtener pagos pendientes de revisión de moratorio
  getPagosPendientesMoratorio: async () => {
    try {
      const response = await api.get('/moratorios/pendientes');
      return response.data;
    } catch (error) {
      console.error('Error al obtener pagos pendientes de moratorio:', error);
      throw error.response?.data || { message: 'Error al obtener pagos pendientes' };
    }
  },

  // Obtener estadísticas generales de moratorios
  getEstadisticasMoratorios: async () => {
    try {
      const response = await api.get('/moratorios/estadisticas');
      return response.data;
    } catch (error) {
      console.error('Error al obtener estadísticas de moratorios:', error);
      throw error.response?.data || { message: 'Error al obtener estadísticas' };
    }
  },

  // Obtener historial de moratorios de un cliente específico
  getHistorialMoratoriosCliente: async (clienteId) => {
    try {
      const response = await api.get(`/moratorios/cliente/${clienteId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener historial de moratorios del cliente:', error);
      throw error.response?.data || { message: 'Error al obtener historial' };
    }
  },

  // Obtener moratorio específico por ID
  getMoratorioById: async (moratorioId) => {
    try {
      const response = await api.get(`/moratorios/${moratorioId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener moratorio:', error);
      throw error.response?.data || { message: 'Error al obtener moratorio' };
    }
  },

  // Aplicar moratorio manualmente a un pago
  aplicarMoratorio: async (data) => {
    try {
      const response = await api.post('/moratorios/aplicar', data);
      return response.data;
    } catch (error) {
      console.error('Error al aplicar moratorio:', error);
      throw error.response?.data || { message: 'Error al aplicar moratorio' };
    }
  },

  // Quitar/desactivar un moratorio
  quitarMoratorio: async (data) => {
    try {
      const response = await api.put('/moratorios/quitar', data);
      return response.data;
    } catch (error) {
      console.error('Error al quitar moratorio:', error);
      throw error.response?.data || { message: 'Error al quitar moratorio' };
    }
  },

  // Modificar monto de un moratorio existente
  modificarMontoMoratorio: async (data) => {
    try {
      const response = await api.put('/moratorios/modificar', data);
      return response.data;
    } catch (error) {
      console.error('Error al modificar moratorio:', error);
      throw error.response?.data || { message: 'Error al modificar moratorio' };
    }
  },

  // Método de utilidad para calcular moratorio
  calcularMoratorio: (montoBase, porcentaje = 50, dias) => {
    return (montoBase * porcentaje / 100) * dias;
  },

  // Calcular días de atraso
  calcularDiasAtraso: (fechaVencimiento) => {
    const hoy = new Date();
    const vencimiento = new Date(fechaVencimiento);
    const diferencia = hoy - vencimiento;
    return Math.max(0, Math.floor(diferencia / (1000 * 60 * 60 * 24)));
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
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  },

  // Obtener color de estado según días de atraso (Material UI)
  getColorEstadoAtraso: (diasAtraso) => {
    if (diasAtraso > 7) return 'error';
    if (diasAtraso > 3) return 'warning';
    return 'default';
  },

  // Obtener severidad para alertas (Material UI)
  getSeveridadAlerta: (diasAtraso) => {
    if (diasAtraso > 7) return 'error';
    if (diasAtraso > 3) return 'warning';
    return 'info';
  },

  // Validar datos para aplicar moratorio
  validarDatosAplicarMoratorio: (datos) => {
    const errores = [];

    if (!datos.pagoId) errores.push('ID del pago es requerido');
    if (!datos.dias || datos.dias <= 0) errores.push('Días debe ser mayor a 0');
    if (!datos.monto || datos.monto <= 0) errores.push('Monto debe ser mayor a 0');
    if (!datos.usuarioId) errores.push('Usuario es requerido');

    return {
      esValido: errores.length === 0,
      errores
    };
  },

  // Validar datos para modificar moratorio
  validarDatosModificarMoratorio: (datos) => {
    const errores = [];

    if (!datos.moratorioId) errores.push('ID del moratorio es requerido');
    if (!datos.nuevoMonto || datos.nuevoMonto <= 0) errores.push('Nuevo monto debe ser mayor a 0');
    if (!datos.usuarioId) errores.push('Usuario es requerido');
    if (!datos.accion || !['subir', 'bajar'].includes(datos.accion)) {
      errores.push('Acción debe ser "subir" o "bajar"');
    }

    return {
      esValido: errores.length === 0,
      errores
    };
  }
};