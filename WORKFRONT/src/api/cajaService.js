import api from './axios.js';

export const cajaService = {
  
  // Crear nueva caja mensual
  crearCaja: async (mes, año, montoInicial) => {
    try {
      const response = await api.post('/caja', {
        mes,
        año,
        montoInicial
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al crear caja' };
    }
  },
  getHistorialDetallado: async (año = null, limit = 12) => {
    try {
      const params = new URLSearchParams();
      if (año) params.append('año', año);
      if (limit) params.append('limit', limit);
      
      const queryString = params.toString();
      const url = `/caja/historial-detallado${queryString ? `?${queryString}` : ''}`;
      
      console.log('📚 Solicitando historial detallado:', url);
      const response = await api.get(url);
      
      console.log('✅ Historial recibido:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener historial detallado:', error);
      throw error.response?.data || { message: 'Error al obtener historial de cajas' };
    }
  },

// 1. Validar trabajador antes de crear préstamo
  validarTrabajadorParaPrestamo: async (trabajadorId, monto) => {
    try {
      const response = await api.post('/caja/validar-prestamo', {
        trabajadorId,
        monto
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al validar trabajador' };
    }
  },

 // 2. Dashboard del trabajador
  getDashboardTrabajador: async (trabajadorId, fecha = null) => {
    try {
      const params = fecha ? `?fecha=${fecha}` : '';
      const response = await api.get(`/caja/trabajador/${trabajadorId}/dashboard${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener dashboard' };
    }
  },

 // 3. Resumen para cierre diario
  getResumenCierreDiario: async (trabajadorId, fecha = null) => {
    try {
      const params = fecha ? `?fecha=${fecha}` : '';
      const response = await api.get(`/caja/trabajador/${trabajadorId}/resumen-cierre${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener resumen de cierre' };
    }
  },


  // 4. Cerrar día del trabajador
  cerrarDiaTrabajador: async (trabajadorId, montoDevuelto, observaciones = '', fecha = null) => {
    try {
      const response = await api.post(`/caja/trabajador/${trabajadorId}/cerrar-dia`, {
        montoDevuelto,
        observaciones,
        fecha
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al cerrar día' };
    }
  },



   // 5. Reporte consolidado de caja
  getReporteConsolidado: async (cajaId) => {
    try {
      const response = await api.get(`/caja/${cajaId}/reporte-consolidado`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener reporte consolidado' };
    }
  },

  // 6. Validar estado general del sistema
  validarEstadoSistema: async () => {
    try {
      const response = await api.get('/sistema/estado');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al validar estado del sistema' };
    }
  },

  // 7. Métodos de utilidad para el nuevo flujo
  
  // Verificar si trabajador puede crear préstamos
  puedeCrearPrestamos: async (trabajadorId) => {
    try {
      const dashboard = await cajaService.getDashboardTrabajador(trabajadorId);
      return dashboard.status?.puedeCrearPrestamos || false;
    } catch (error) {
      return false;
    }
  },

  // Verificar si trabajador puede cobrar
  puedeCobrar: async (trabajadorId) => {
    try {
      const dashboard = await cajaService.getDashboardTrabajador(trabajadorId);
      return dashboard.status?.puedeCobrar || false;
    } catch (error) {
      return false;
    }
  },

  // Obtener balance en tiempo real del trabajador
  getBalanceTrabajador: async (trabajadorId) => {
    try {
      const dashboard = await cajaService.getDashboardTrabajador(trabajadorId);
      return dashboard.caja?.balance || null;
    } catch (error) {
      return null;
    }
  },
  

getCajaActual: async () => {
  try {
    console.log('📡 Solicitando caja actual...');
    const response = await api.get('/caja/actual');
    
    console.log('✅ Respuesta recibida:', response.data);
    
    // Manejar respuesta exitosa con nueva estructura
    if (response.data.success && response.data.data) {
      return {
        caja: response.data.data.caja,
        balance: response.data.data.balance,
        periodo: response.data.data.periodo
      };
    }
    
    // Fallback para estructura anterior
    return response.data;
    
  } catch (error) {
    console.error('❌ Error en getCajaActual:', error);
    
    // Manejar específicamente el caso de "no hay caja"
    if (error.response?.status === 404) {
      const errorData = error.response.data;
      
      // Verificar si es el error esperado de "no hay caja"
      if (errorData?.code === 'NO_CAJA_FOUND' || 
          errorData?.message?.includes('No hay caja abierta')) {
        
        console.log('📝 No hay caja abierta para este mes - Error esperado');
        
        // Crear un error personalizado que el componente pueda manejar
        const noCajaError = new Error('No hay caja abierta para este mes');
        noCajaError.code = 'NO_CAJA_FOUND';
        noCajaError.shouldCreateCaja = true;
        noCajaError.mes = errorData?.data?.mes;
        noCajaError.año = errorData?.data?.año;
        
        throw noCajaError;
      }
    }
    
    // Para otros errores, usar la estructura original
    const errorMsg = error.response?.data?.message || 
                    error.message || 
                    'Error al obtener caja actual';
    
    const customError = new Error(errorMsg);
    customError.status = error.response?.status;
    customError.code = error.response?.data?.code;
    
    throw customError;
  }
},

  // Obtener caja por ID
  getCajaById: async (cajaId) => {
    try {
      const response = await api.get(`/caja/${cajaId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener caja' };
    }
  },

  // Cerrar caja mensual
  cerrarCaja: async (cajaId) => {
    try {
      const response = await api.post(`/caja/${cajaId}/cerrar`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al cerrar caja' };
    }
  },

  // Obtener movimientos de caja
  getMovimientos: async (cajaId, filtros = {}) => {
    try {
      const params = new URLSearchParams();
      if (filtros.tipo) params.append('tipo', filtros.tipo);
      if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
      if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
      if (filtros.trabajadorId) params.append('trabajadorId', filtros.trabajadorId);

      const response = await api.get(`/caja/${cajaId}/movimientos?${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener movimientos' };
    }
  },

  // ============= ASIGNACIONES =============
  
  // Asignar dinero a trabajador
  asignarDinero: async (trabajadorId, monto, notas = '') => {
    try {
      const response = await api.post('/caja/asignar', {
        trabajadorId,
        monto,
        notas
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al asignar dinero' };
    }
  },

  // Procesar devolución de trabajador
  procesarDevolucion: async (asignacionId, montoDevuelto, observaciones = '') => {
    try {
      const response = await api.post(`/caja/asignacion/${asignacionId}/devolucion`, {
        montoDevuelto,
        observaciones
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al procesar devolución' };
    }
  },

  // Obtener asignaciones del día
  getAsignacionesDelDia: async (fecha = null) => {
    try {
      const params = fecha ? `?fecha=${fecha}` : '';
      const response = await api.get(`/caja/asignaciones/dia${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener asignaciones' };
    }
  },

  // Obtener asignaciones por trabajador
  getAsignacionesPorTrabajador: async (trabajadorId, estado = null) => {
    try {
      const params = estado ? `?status=${estado}` : '';
      const response = await api.get(`/caja/asignaciones/trabajador/${trabajadorId}${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener asignaciones del trabajador' };
    }
  },

  // Registrar préstamo en asignación
  registrarPrestamoEnAsignacion: async (asignacionId, prestamoData) => {
    try {
      const response = await api.post(`/caja/asignacion/${asignacionId}/prestamo`, prestamoData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al registrar préstamo' };
    }
  },

  // Registrar cobro en asignación
  registrarCobroEnAsignacion: async (asignacionId, cobroData) => {
    try {
      const response = await api.post(`/caja/asignacion/${asignacionId}/cobro`, cobroData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al registrar cobro' };
    }
  },

  // ============= REPORTES DIARIOS =============
  
  // Crear reporte diario
  crearReporteDiario: async (reporteData) => {
    try {
      const response = await api.post('/reportes-diarios', reporteData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al crear reporte diario' };
    }
  },

  // Obtener reporte diario por trabajador y fecha
  getReporteDiario: async (trabajadorId, fecha) => {
    try {
      const response = await api.get(`/reportes-diarios/trabajador/${trabajadorId}`, {
        params: { fecha }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener reporte diario' };
    }
  },

  // Enviar reporte diario
  enviarReporteDiario: async (reporteId, montoDevuelto, notas) => {
    try {
      const response = await api.post(`/reportes-diarios/${reporteId}/enviar`, {
        montoDevuelto,
        notas
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al enviar reporte' };
    }
  },

  // Revisar reporte diario (administrador)
  revisarReporteDiario: async (reporteId, aprobado, comentarios, discrepancias = []) => {
    try {
      const response = await api.post(`/reportes-diarios/${reporteId}/revisar`, {
        aprobado,
        comentarios,
        discrepancias
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al revisar reporte' };
    }
  },

  // Agregar préstamo a reporte diario
  agregarPrestamoAReporte: async (reporteId, prestamoData) => {
    try {
      const response = await api.post(`/reportes-diarios/${reporteId}/prestamo`, prestamoData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al agregar préstamo al reporte' };
    }
  },

  // Agregar cobro a reporte diario
  agregarCobroAReporte: async (reporteId, cobroData) => {
    try {
      const response = await api.post(`/reportes-diarios/${reporteId}/cobro`, cobroData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al agregar cobro al reporte' };
    }
  },

  // Agregar incidencia a reporte diario
  agregarIncidenciaAReporte: async (reporteId, tipo, clienteId, descripcion) => {
    try {
      const response = await api.post(`/reportes-diarios/${reporteId}/incidencia`, {
        tipo,
        clienteId,
        descripcion
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al agregar incidencia' };
    }
  },

  // ============= REPORTES Y ESTADÍSTICAS =============
  
  // Generar reporte mensual
  generarReporteMensual: async (mes, año) => {
    try {
      const response = await api.get(`/caja/reporte/${mes}/${año}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al generar reporte mensual' };
    }
  },

  // Obtener estadísticas de caja
  getEstadisticasCaja: async (cajaId) => {
    try {
      const response = await api.get(`/caja/${cajaId}/estadisticas`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener estadísticas' };
    }
  },

  // Obtener historial de cajas
  getHistorialCajas: async (año = null) => {
    try {
      const params = año ? `?año=${año}` : '';
      const response = await api.get(`/caja/historial${params}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener historial de cajas' };
    }
  },

  // Comparar períodos
  compararPeriodos: async (periodo1, periodo2) => {
    try {
      const response = await api.post('/caja/comparar', {
        periodo1,
        periodo2
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al comparar períodos' };
    }
  },

  // ============= UTILIDADES =============
  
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
      month: 'long',
      day: 'numeric'
    });
  },

  // Formatear hora
  formatearHora: (fecha) => {
    return new Date(fecha).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Calcular porcentaje
  calcularPorcentaje: (valor, total) => {
    if (total === 0) return 0;
    return ((valor / total) * 100).toFixed(2);
  },

  // Obtener color por tipo de movimiento
  getColorMovimiento: (tipo) => {
    const colores = {
      'ingreso': 'success',
      'egreso': 'error',
      'asignacion': 'warning',
      'devolucion': 'info',
      'ajuste': 'default'
    };
    return colores[tipo] || 'default';
  },

  // Obtener icono por tipo de movimiento
  getIconoMovimiento: (tipo) => {
    const iconos = {
      'ingreso': 'ArrowDownward',
      'egreso': 'ArrowUpward',
      'asignacion': 'PersonAdd',
      'devolucion': 'AssignmentReturn',
      'ajuste': 'Settings'
    };
    return iconos[tipo] || 'AttachMoney';
  },

  // Validar fondos disponibles
  validarFondosDisponibles: (caja, montoSolicitado) => {
    const disponible = caja.montoActual - caja.montoAsignado;
    return {
      suficiente: montoSolicitado <= disponible,
      disponible,
      faltante: montoSolicitado > disponible ? montoSolicitado - disponible : 0
    };
  },

  // Calcular resumen del día
  calcularResumenDia: (asignaciones) => {
    return asignaciones.reduce((acc, asig) => ({
      totalAsignado: acc.totalAsignado + asig.montoAsignado,
      totalUtilizado: acc.totalUtilizado + asig.montoUtilizado,
      totalRecaudado: acc.totalRecaudado + asig.montoRecaudado,
      totalDevuelto: acc.totalDevuelto + asig.montoDevuelto,
      prestamosRealizados: acc.prestamosRealizados + asig.prestamosRealizados.length,
      cobrosRealizados: acc.cobrosRealizados + asig.cobrosRealizados.length,
      trabajadores: acc.trabajadores + 1
    }), {
      totalAsignado: 0,
      totalUtilizado: 0,
      totalRecaudado: 0,
      totalDevuelto: 0,
      prestamosRealizados: 0,
      cobrosRealizados: 0,
      trabajadores: 0
    });
  }
};