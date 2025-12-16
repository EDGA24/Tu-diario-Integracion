import api from './axios.js';

export const pagosDiariosService = {
  // Obtener ruta de cobranza diaria por trabajador
  async obtenerRutaCobranza(trabajadorId, fecha = null) {
    try {
      const params = fecha ? { fecha: fecha.toISOString().split('T')[0] } : {};
      const response = await api.get(`/pagos-diarios/ruta-cobranza/${trabajadorId}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener ruta de cobranza');
    }
  },

  // Procesar pago diario completo
  async procesarPagoDiario(pagoId, montoPagado, trabajadorId, observaciones = '') {
    try {
      const response = await api.post(`/pagos-diarios/procesar/${pagoId}`, {
        montoPagado,
        trabajadorId,
        observaciones
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al procesar pago diario');
    }
  },

  // Registrar abono parcial
  async registrarAbonoParcial(pagoId, monto, trabajadorId, observaciones = '', tipoAbono = 'efectivo') {
    try {
      const response = await api.post(`/pagos-diarios/abono/${pagoId}`, {
        monto,
        trabajadorId,
        observaciones,
        tipoAbono
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al registrar abono parcial');
    }
  },

  // Obtener pagos del día
  async obtenerPagosDelDia(fecha = null, trabajadorId = null) {
    try {
      const params = {};
      if (fecha) params.fecha = fecha.toISOString().split('T')[0];
      if (trabajadorId) params.trabajadorId = trabajadorId;
      
      const response = await api.get('/pagos-diarios/del-dia', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener pagos del día');
    }
  },

  // Obtener resumen diario
  async obtenerResumenDiario(fecha = null, trabajadorId = null) {
    try {
      const params = {};
      if (fecha) params.fecha = fecha.toISOString().split('T')[0];
      if (trabajadorId) params.trabajadorId = trabajadorId;
      
      const response = await api.get('/pagos-diarios/resumen', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener resumen diario');
    }
  },

  // Obtener pagos vencidos
  async obtenerPagosVencidos(trabajadorId = null) {
    try {
      const params = trabajadorId ? { trabajadorId } : {};
      const response = await api.get('/pagos-diarios/vencidos', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener pagos vencidos');
    }
  },

  // Obtener calendario mensual
  async obtenerCalendario(mes, año, clienteId = null) {
    try {
      const params = clienteId ? { clienteId } : {};
      const response = await api.get(`/pagos-diarios/calendario/${mes}/${año}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener calendario');
    }
  },

  // Obtener historial de abonos
  async obtenerHistorialAbonos(pagoId) {
    try {
      const response = await api.get(`/pagos-diarios/historial/${pagoId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener historial de abonos');
    }
  },

  // Generar reporte de productividad
  async generarReporteProductividad(trabajadorId, fechaInicio = null, fechaFin = null) {
    try {
      const params = {};
      if (fechaInicio) params.fechaInicio = fechaInicio.toISOString().split('T')[0];
      if (fechaFin) params.fechaFin = fechaFin.toISOString().split('T')[0];
      
      const response = await api.get(`/pagos-diarios/reporte-productividad/${trabajadorId}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al generar reporte de productividad');
    }
  }
};