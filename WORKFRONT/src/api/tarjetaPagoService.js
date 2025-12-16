import api from './axios.js';

export const tarjetaPagoService = {
  // ✅ CORREGIDO: Usar la ruta que tienes en tu backend
  obtenerPrestamosConProgreso: async () => {
    try {
      const response = await api.get('/prestamos/progreso');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener préstamos con progreso' };
    }
  },

  // ✅ NUEVO: Obtener datos para vista previa (usando rutas que SÍ tienes)
  obtenerDatosVistaPrevia: async (prestamoId) => {
    try {
      // Obtener información del préstamo
      const prestamoResponse = await api.get(`/prestamos/${prestamoId}`);
      const prestamo = prestamoResponse.data;

      // Obtener pagos del préstamo
      const pagosResponse = await api.get(`/pagos/prestamo/${prestamoId}`);
      const pagos = pagosResponse.data;

      return { prestamo, pagos };
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener datos del préstamo' };
    }
  },

  // ✅ REEMPLAZAR el método generarTarjetaPDF existente
generarTarjetaPDF: async (prestamoId) => {
  try {
    console.log(`🔍 Generando PDF real para préstamo: ${prestamoId}`);
    
    const response = await api.get(`/tarjetas-pago/generar-pdf/${prestamoId}`, {
      responseType: 'blob',
      headers: {
        'Accept': 'application/pdf'
      },
      timeout: 30000
    });
    
    // ✅ VERIFICACIONES ADICIONALES
    console.log('📄 Content-Type:', response.headers['content-type']);
    console.log('📄 Blob size:', response.data.size);
    
    // ✅ VERIFICAR QUE SEA UN BLOB VÁLIDO
    if (!response.data || response.data.size === 0) {
      throw new Error('El servidor devolvió un archivo vacío');
    }
    
    // ✅ VERIFICAR CONTENT-TYPE
    const contentType = response.headers['content-type'] || response.headers['Content-Type'];
    if (contentType && !contentType.includes('application/pdf') && !contentType.includes('application/octet-stream')) {
      console.warn('⚠️ Content-Type inesperado:', contentType);
      console.warn('⚠️ Esto podría indicar que se recibió HTML/JavaScript en lugar de PDF');
      
      // ✅ SI ES TEXTO, INTENTAR LEERLO PARA DEBUG
      if (contentType.includes('text') || contentType.includes('html')) {
        const text = await response.data.text();
        console.error('❌ Contenido recibido (primeros 500 chars):', text.substring(0, 500));
        throw new Error(`Servidor devolvió ${contentType} en lugar de PDF`);
      }
    }
    
    console.log('✅ PDF generado exitosamente');
    return response.data;
  } catch (error) {
    console.error('❌ Error al generar PDF:', error);
    
    if (error.response) {
      console.error('❌ Status:', error.response.status);
      console.error('❌ Headers:', error.response.headers);
      console.error('❌ Data type:', typeof error.response.data);
    }
    
    throw error.response?.data || error || { message: 'Error al generar la tarjeta PDF' };
  }
},

  // 🔧 TEMPORAL: Métodos para cuando implementes el backend de tarjetas
  obtenerTarjeta: async (prestamoId) => {
    try {
      // 🔧 FUTURO: const response = await api.get(`/tarjetas-pago/${prestamoId}`);
      console.log(`🔧 DESARROLLO: Obteniendo tarjeta para ${prestamoId}`);
      return { message: 'Método en desarrollo' };
    } catch (error) {
      throw { message: 'Error al obtener la tarjeta (en desarrollo)' };
    }
  },

  marcarComoImpresa: async (tarjetaId, observaciones = '') => {
    try {
      // 🔧 FUTURO: const response = await api.put(`/tarjetas-pago/marcar-impresa/${tarjetaId}`, { observaciones });
      console.log(`🔧 DESARROLLO: Marcando tarjeta ${tarjetaId} como impresa`);
      return { message: 'Marcado como impresa (simulación)' };
    } catch (error) {
      throw { message: 'Error al marcar tarjeta como impresa (en desarrollo)' };
    }
  },

  // ✅ CORREGIDO: Usar la ruta correcta
  buscarPrestamos: async (filtros = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (filtros.busqueda) params.append('q', filtros.busqueda);
      if (filtros.estado && filtros.estado !== 'todos') params.append('estado', filtros.estado);
      if (filtros.fechaDesde) params.append('fechaDesde', filtros.fechaDesde);
      if (filtros.fechaHasta) params.append('fechaHasta', filtros.fechaHasta);

      // ✅ CORREGIDO: Usar la ruta que tienes
      const response = await api.get(`/prestamos/progreso?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al buscar préstamos' };
    }
  },

  // ✅ FUNCIONA: Estadísticas
  obtenerEstadisticasTarjetas: async () => {
    try {
      const prestamos = await tarjetaPagoService.obtenerPrestamosConProgreso();
      
      const estadisticas = {
        totalTarjetas: prestamos.length,
        tarjetasActivas: prestamos.filter(p => p.status === 'activo').length,
        tarjetasCompletadas: prestamos.filter(p => p.status === 'pagado').length,
        tarjetasMorosas: prestamos.filter(p => p.status === 'moroso').length,
        progresoPromedio: prestamos.length > 0 
          ? Math.round(prestamos.reduce((sum, p) => sum + (p.progreso || 0), 0) / prestamos.length)
          : 0,
        prestamosRecientes: prestamos
          .sort((a, b) => new Date(b.fechaIngreso) - new Date(a.fechaIngreso))
          .slice(0, 5)
      };

      return estadisticas;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener estadísticas de tarjetas' };
    }
  },

  // ✅ FUNCIONA: Validar préstamo
  validarPrestamo: async (prestamoId) => {
    try {
      const response = await api.get(`/prestamos/${prestamoId}`);
      const prestamo = response.data;
      
      if (!prestamo.cliente) {
        throw { message: 'El préstamo no tiene cliente asignado' };
      }
      
      if (!prestamo.numeroContrato) {
        throw { message: 'El préstamo no tiene número de contrato' };
      }

      return { valido: true, prestamo };
    } catch (error) {
      throw error.response?.data || { message: 'Error al validar préstamo' };
    }
  },

// ✅ REEMPLAZAR el método descargarArchivo existente
descargarArchivo: (blob, nombreArchivo) => {
  try {
    console.log(`📥 Iniciando descarga: ${nombreArchivo}`);
    
    // ✅ VERIFICACIONES EXHAUSTIVAS
    if (!blob) {
      console.error('❌ Blob es null o undefined');
      return { success: false, error: 'No se recibió archivo del servidor' };
    }
    
    if (!(blob instanceof Blob)) {
      console.error('❌ El objeto no es un Blob:', typeof blob, blob);
      return { success: false, error: 'Formato de archivo inválido recibido del servidor' };
    }
    
    if (blob.size === 0) {
      console.error('❌ El archivo está vacío');
      return { success: false, error: 'El archivo recibido está vacío' };
    }
    
    console.log(`✅ Blob válido: ${blob.size} bytes, tipo: ${blob.type}`);
    
    // ✅ VERIFICAR TIPO DE BLOB
    if (blob.type && !blob.type.includes('application/pdf') && !blob.type.includes('application/octet-stream')) {
      console.warn(`⚠️ Tipo de blob inesperado: ${blob.type}`);
    }
    
    // ✅ CREAR URL Y DESCARGAR
    const url = window.URL.createObjectURL(blob);
    console.log(`✅ URL creada para descarga`);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    link.style.display = 'none';
    
    // ✅ AGREGAR AL DOM, HACER CLIC Y REMOVER
    document.body.appendChild(link);
    console.log(`✅ Link agregado al DOM`);
    
    link.click();
    console.log(`✅ Click ejecutado, descarga iniciada`);
    
    // ✅ LIMPIAR DESPUÉS DE UN BREVE DELAY
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
      window.URL.revokeObjectURL(url);
      console.log(`✅ Recursos limpiados`);
    }, 100);
    
    return { success: true };
    
  } catch (error) {
    console.error('❌ Error al descargar archivo:', error);
    return { 
      success: false, 
      error: `Error al descargar: ${error.message}` 
    };
  }
},

// ✅ REEMPLAZAR el método generarYDescargarTarjeta existente
generarYDescargarTarjeta: async (prestamoId, numeroContrato) => {
  try {
    console.log(`🚀 Iniciando descarga completa para préstamo: ${prestamoId}`);
    
    // ✅ VALIDAR PRÉSTAMO PRIMERO
    await tarjetaPagoService.validarPrestamo(prestamoId);
    console.log(`✅ Préstamo validado`);
    
    // ✅ GENERAR PDF
    const blob = await tarjetaPagoService.generarTarjetaPDF(prestamoId);
    console.log(`✅ PDF generado, tamaño: ${blob.size} bytes`);
    
    // ✅ GENERAR NOMBRE DE ARCHIVO CON EXTENSIÓN .PDF
    const fecha = new Date().toISOString().split('T')[0];
    const nombreArchivo = `tarjeta-pagos-${numeroContrato}-${fecha}.pdf`; // ✅ CAMBIADO DE .txt A .pdf
    
    // ✅ DESCARGAR
    const resultado = tarjetaPagoService.descargarArchivo(blob, nombreArchivo);
    
    if (resultado.success) {
      console.log(`🎉 Descarga exitosa: ${nombreArchivo}`);
      return { 
        success: true, 
        mensaje: '✅ Tarjeta PDF descargada exitosamente',
        nombreArchivo 
      };
    } else {
      throw new Error(resultado.error);
    }
    
  } catch (error) {
    console.error('❌ Error en descarga completa:', error);
    throw error.response?.data || error || { 
      message: 'Error al generar y descargar tarjeta' 
    };
  }
},
  // ✅ FUNCIONA: Obtener historial del cliente
  obtenerHistorialCliente: async (clienteId) => {
    try {
      const response = await api.get(`/clientes/historial/${clienteId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener historial del cliente' };
    }
  },

  // ✅ FUNCIONA: Todas las funciones de formateo y helpers
  formatearMoneda: (monto) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(monto);
  },

  formatearFecha: (fecha) => {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  formatearFechaHora: (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  obtenerColorEstado: (estado) => {
    const colores = {
      activo: { bg: 'bg-blue-100', text: 'text-blue-800', badge: 'badge-blue' },
      pagado: { bg: 'bg-green-100', text: 'text-green-800', badge: 'badge-green' },
      moroso: { bg: 'bg-red-100', text: 'text-red-800', badge: 'badge-red' },
      renovado: { bg: 'bg-purple-100', text: 'text-purple-800', badge: 'badge-purple' },
      cancelado: { bg: 'bg-gray-100', text: 'text-gray-800', badge: 'badge-gray' }
    };
    return colores[estado] || colores.activo;
  },

  obtenerIconoProgreso: (progreso) => {
    if (progreso === 100) return { icon: 'CheckCircle', color: 'text-green-500' };
    if (progreso >= 75) return { icon: 'TrendingUp', color: 'text-blue-500' };
    if (progreso >= 50) return { icon: 'AlertCircle', color: 'text-yellow-500' };
    if (progreso >= 25) return { icon: 'Clock', color: 'text-orange-500' };
    return { icon: 'XCircle', color: 'text-red-500' };
  },

  calcularEstadoProgreso: (progreso) => {
    if (progreso === 100) return 'Completado';
    if (progreso >= 75) return 'Avanzado';
    if (progreso >= 50) return 'En progreso';
    if (progreso >= 25) return 'Inicial';
    return 'Sin avance';
  },

  validarFiltros: (filtros) => {
    const errores = [];
    
    if (filtros.fechaDesde && filtros.fechaHasta) {
      const desde = new Date(filtros.fechaDesde);
      const hasta = new Date(filtros.fechaHasta);
      
      if (desde > hasta) {
        errores.push('La fecha de inicio debe ser anterior a la fecha final');
      }
      
      if (hasta > new Date()) {
        errores.push('La fecha final no puede ser futura');
      }
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  },

  generarNombreArchivo: (numeroContrato, sufijo = '') => {
    const fecha = new Date().toISOString().split('T')[0];
    const hora = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    const sufijoFinal = sufijo ? `-${sufijo}` : '';
    return `tarjeta-pagos-${numeroContrato}-${fecha}-${hora}${sufijoFinal}.pdf`;
  },

  verificarSoporteDescarga: () => {
    const isSupported = !!(window.URL && window.URL.createObjectURL);
    return {
      soportado: isSupported,
      mensaje: isSupported 
        ? 'Descarga de archivos soportada' 
        : 'Tu navegador no soporta descarga de archivos'
    };
  }
};