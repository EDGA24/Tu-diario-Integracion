import api from './axios.js';

export const prestamoService = {
  // Obtener todos los préstamos
  getPrestamos: async () => {
    try {
      const response = await api.get('/prestamos');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamos' };
    }
  },

  // Obtener préstamos con progreso (ahora soporta filtro por tipo)
  getPrestamosConProgreso: async (tipoPrestamo = null) => {
    try {
      const params = tipoPrestamo ? { tipoPrestamo } : {};
      const response = await api.get('/prestamos/con-progreso', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamos con progreso' };
    }
  },

  // NUEVO: Obtener préstamos por tipo específico
  getPrestamosPorTipo: async (tipoPrestamo) => {
    try {
      const response = await api.get(`/prestamos/tipo/${tipoPrestamo}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamos por tipo' };
    }
  },

  // Obtener préstamo por ID
  getPrestamoById: async (id) => {
    try {
      const response = await api.get(`/prestamos/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamo' };
    }
  },

  createPrestamo: async (prestamoData) => {
  try {
    console.log('🔍 Datos recibidos en servicio:', prestamoData);
    
    // Debug: Verificar que trabajadorId esté presente
    if (!prestamoData.trabajadorId) {
      console.error('❌ trabajadorId faltante en:', prestamoData);
      throw new Error('El trabajadorId es obligatorio');
    }
    
    const payload = {
      clienteId: prestamoData.clienteId,
      trabajadorId: prestamoData.trabajadorId, // ⭐ CRÍTICO
      monto: parseFloat(prestamoData.monto),
      tipoPrestamo: prestamoData.tipoPrestamo || 'semanal',
      plazo: parseInt(prestamoData.plazo)
    };
    
    // Solo agregar configuración diaria si es necesario
    if (prestamoData.tipoPrestamo === 'diario' && prestamoData.configuracionDiaria) {
      payload.configuracionDiaria = prestamoData.configuracionDiaria;
    }
    
    console.log('📤 Payload enviado al backend:', payload);
    
    const response = await api.post('/prestamos', payload);
    return response.data;
  } catch (error) {
    console.error('❌ Error en createPrestamo:', error);
    throw error.response?.data || { message: 'Error al crear préstamo' };
  }
},

  // Renovar préstamo (compatible con ambos tipos)
  renovarPrestamo: async (prestamoId, nuevoMonto, nuevoPlazo = null) => {
    try {
      const payload = { nuevoMonto };
      if (nuevoPlazo) payload.nuevoPlazo = nuevoPlazo;
      
      const response = await api.post(`/prestamos/${prestamoId}/renovar`, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al renovar préstamo' };
    }
  },

  // NUEVO: Obtener estadísticas comparativas por tipo
  getEstadisticasComparativas: async (fechaInicio = null, fechaFin = null) => {
    try {
      const params = {};
      if (fechaInicio) params.fechaInicio = fechaInicio.toISOString().split('T')[0];
      if (fechaFin) params.fechaFin = fechaFin.toISOString().split('T')[0];
      
      const response = await api.get('/prestamos/estadisticas/comparativo', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener estadísticas' };
    }
  },

  // NUEVO: Simular préstamo diario
  simularPrestamoDiario: async (monto, plazo = 22, porcentajeInteres = 20) => {
    try {
      const response = await api.post('/prestamos/diarios/simular', {
        monto: parseFloat(monto),
        plazo: parseInt(plazo),
        porcentajeInteres: parseFloat(porcentajeInteres)
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al simular préstamo' };
    }
  },

  // NUEVO: Obtener préstamos diarios que pueden renovar
  getPrestamosDiariosRenovables: async () => {
    try {
      const response = await api.get('/prestamos/diarios/pueden-renovar');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamos renovables' };
    }
  },

  // ACTUALIZADO: Calcular préstamo (ahora soporta ambos tipos)
  calcularPrestamo: (monto, plazo = 12, tipoPrestamo = 'semanal', configuracionDiaria = null) => {
    let montoTotal, montoPorPeriodo, interes, tasaInteres;
    
    if (tipoPrestamo === 'semanal') {
      // Lógica original para préstamos semanales
      const tasa = 0.50; // 50%
      interes = monto * tasa;
      montoTotal = monto + interes;
      montoPorPeriodo = montoTotal / plazo;
      tasaInteres = (tasa * 100) + '%';
    } else {
      // Nueva lógica para préstamos diarios
      const porcentajeInteres = configuracionDiaria?.porcentajeInteres || 20;
      const tasa = porcentajeInteres / 100;
      interes = monto * tasa;
      montoTotal = monto + interes;
      montoPorPeriodo = montoTotal / plazo;
      tasaInteres = porcentajeInteres + '%';
    }
    
    return {
      montoSolicitado: monto,
      interes: Math.round(interes),
      montoTotal: Math.round(montoTotal),
      [tipoPrestamo === 'semanal' ? 'montoSemanal' : 'montoDiario']: Math.round(montoPorPeriodo * 100) / 100,
      plazo: plazo,
      tasaInteres: tasaInteres,
      tipoPrestamo: tipoPrestamo
    };
  },

  // NUEVO: Función helper específica para préstamos semanales (compatibilidad)
  calcularPrestamoSemanal: (monto, plazo = 12) => {
    return prestamoService.calcularPrestamo(monto, plazo, 'semanal');
  },

  // NUEVO: Función helper específica para préstamos diarios
  calcularPrestamoDiario: (monto, plazo = 22, porcentajeInteres = 20) => {
    const configuracionDiaria = { porcentajeInteres };
    return prestamoService.calcularPrestamo(monto, plazo, 'diario', configuracionDiaria);
  },

  // NUEVO: Comparar ambos tipos de préstamo
  compararTiposPrestamo: (monto) => {
    const semanal = prestamoService.calcularPrestamoSemanal(monto, 12);
    const diario = prestamoService.calcularPrestamoDiario(monto, 22, 20);
    
    return {
      semanal: {
        ...semanal,
        duracionDias: 12 * 7, // 84 días
        unidad: 'semanas'
      },
      diario: {
        ...diario,
        duracionDias: 22,
        unidad: 'días'
      },
      comparacion: {
        ahorroDinero: semanal.montoTotal - diario.montoTotal,
        ahorroTiempo: (12 * 7) - 22, // días ahorrados
        mejorOpcion: semanal.montoTotal > diario.montoTotal ? 'diario' : 'semanal'
      }
    };
  }
};