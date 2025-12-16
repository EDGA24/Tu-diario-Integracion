import api from './axios.js';

export const pagoService = {
  // Métodos existentes
  getPagos: async () => {
    try {
      const response = await api.get('/pagos');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener pagos' };
    }
  },

  getPagosPendientes: async () => {
    try {
      const response = await api.get('/pagos/pendientes');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener pagos pendientes' };
    }
  },

  registrarPago: async (pagoData) => {
    try {
      const response = await api.post('/pagos/registrar', pagoData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al registrar pago' };
    }
  },

  getPagosByCliente: async (clienteId) => {
    try {
      const response = await api.get(`/pagos/cliente/${clienteId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener pagos del cliente' };
    }
  },

  registrarAbono: async (pagoId, trabajadorId, montoAbonado, observaciones) => {
    try {
      const response = await api.post('/pagos/abono', {
        pagoId,
        trabajadorId,
        montoAbonado: parseFloat(montoAbonado),
        observaciones
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al registrar abono' };
    }
  },

  getHistorialAbonos: async (pagoId) => {
    try {
      const response = await api.get(`/pagos/${pagoId}/historial`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener historial de abonos' };
    }
  },

  // 🔧 INTEGRACIÓN CON TU SISTEMA DE MORATORIOS EXISTENTE
  quitarMoratorio: async (moratorioId, usuarioId, motivo) => {
    try {
      const response = await api.put('/moratorios/quitar', {
        moratorioId,
        usuarioId,
        motivo
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al quitar moratorio' };
    }
  },

  aplicarMoratorio: async (pagoId, dias, porcentaje, monto, usuarioId) => {
    try {
      const response = await api.post('/moratorios/aplicar', {
        pagoId,
        dias,
        porcentaje,
        monto,
        usuarioId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al aplicar moratorio' };
    }
  },

  modificarMontoMoratorio: async (moratorioId, nuevoMonto, usuarioId, accion) => {
    try {
      const response = await api.put('/moratorios/modificar', {
        moratorioId,
        nuevoMonto,
        usuarioId,
        accion
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al modificar moratorio' };
    }
  },

  // 🔧 MÉTODOS UTILITARIOS ROBUSTOS

  // Obtener información de moratorio de forma robusta
  obtenerInfoMoratorio: (pago) => {
    // 🔧 PRIORIDAD 1: Usar moratorioInfo del backend corregido
    if (pago.moratorioInfo) {
      return {
        diasAtraso: pago.moratorioInfo.dias || 0,
        montoMoratorio: pago.moratorioInfo.monto || 0,
        activo: pago.moratorioInfo.activo || false,
        perdonado: pago.moratorioInfo.perdonado || false,
        existe: pago.moratorioInfo.existe || false,
        _id: pago.moratorioInfo._id,
        calculado: pago.moratorioInfo.calculado || false
      };
    }

    // 🔧 FALLBACK: Calcular si no viene la información (solo para compatibilidad)
    const fechaVencimiento = new Date(pago.fechaVencimiento);
    const fechaActual = new Date();
    const estaVencido = fechaActual > fechaVencimiento && !pago.pagado;
    
    if (!estaVencido) {
      return {
        diasAtraso: 0,
        montoMoratorio: 0,
        activo: false,
        perdonado: false,
        existe: false,
        calculado: false
      };
    }

    // Calcular automáticamente como fallback
    const diasAtraso = Math.floor((fechaActual - fechaVencimiento) / (1000 * 60 * 60 * 24));
    const montoBase = pago.prestamo?.monto || pago.monto;
    const montoMoratorio = (montoBase * 0.5) / 100 * diasAtraso;
    
    return {
      diasAtraso,
      montoMoratorio: Math.round(montoMoratorio * 100) / 100,
      activo: true,
      perdonado: false,
      existe: false,
      calculado: true
    };
  },

  // 🔧 CALCULAR SALDO TOTAL ROBUSTO
  calcularSaldoTotal: (pago) => {
    // Si está pagado, no hay saldo
    if (pago.pagado) {
      return 0;
    }

    // 🔧 PRIORIDAD 1: Usar saldoTotalConMoratorio del backend
    if (pago.saldoTotalConMoratorio !== undefined) {
      return pago.saldoTotalConMoratorio;
    }

    // 🔧 FALLBACK: Calcular manualmente
    const saldoCapital = pago.saldoPendiente || (pago.monto - (pago.montoAbonado || 0));
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    
    // Solo incluir moratorio si está activo Y no fue perdonado
    const moratorioAplicable = (moratorioInfo.activo && !moratorioInfo.perdonado) ? moratorioInfo.montoMoratorio : 0;
    
    console.log(`🔍 Frontend Debug - Pago ${pago.numeroPago}:`);
    console.log(`  Saldo capital: $${saldoCapital}`);
    console.log(`  Moratorio info:`, moratorioInfo);
    console.log(`  Moratorio aplicable: $${moratorioAplicable}`);
    console.log(`  Total: $${saldoCapital + moratorioAplicable}`);
    
    return saldoCapital + moratorioAplicable;
  },

  // 🔧 OBTENER DETALLES COMPLETOS DEL PAGO
  obtenerDetallesPago: (pago) => {
    const saldoCapital = pago.saldoPendiente || (pago.monto - (pago.montoAbonado || 0));
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    const saldoTotal = pagoService.calcularSaldoTotal(pago);
    
    return {
      montoOriginal: pago.monto,
      montoAbonado: pago.montoAbonado || 0,
      saldoCapital: saldoCapital,
      moratorio: moratorioInfo,
      saldoTotal: saldoTotal,
      estaCompleto: pago.pagado,
      estaVencido: moratorioInfo.diasAtraso > 0,
      moratorioPerdonado: moratorioInfo.perdonado
    };
  },

  // 🔧 VALIDAR MONTO DE ABONO ROBUSTO
  validarMontoAbono: (monto, pago) => {
    const errores = [];
    
    if (!monto || monto <= 0) {
      errores.push('El monto debe ser mayor a 0');
      return errores;
    }

    // Usar saldo total calculado de forma robusta
    const saldoTotal = pagoService.calcularSaldoTotal(pago);
    
    // Si no hay saldo pendiente, permitir pagar el monto original
    const montoMaximo = saldoTotal > 0 ? saldoTotal : pago.monto;
    
    if (monto > montoMaximo) {
      errores.push(`El monto no puede ser mayor al total adeudado: ${pagoService.formatearMoneda(montoMaximo)}`);
    }
    
    return errores;
  },

  // 🔧 OBTENER MONTO MÁXIMO PERMITIDO
  obtenerMontoMaximo: (pago) => {
    const saldoTotal = pagoService.calcularSaldoTotal(pago);
    return saldoTotal > 0 ? saldoTotal : pago.monto;
  },

  // Formatear moneda
  formatearMoneda: (monto) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  },

  // 🔧 OBTENER ESTADO DEL PAGO
  getEstadoPago: (pago) => {
    if (pago.pagado || pago.estadoPago === 'completo') {
      return { estado: 'completo', label: 'Completo', color: 'success' };
    }
    
    if (pago.estadoPago === 'parcial' || (pago.montoAbonado > 0 && !pago.pagado)) {
      return { estado: 'parcial', label: 'Parcial', color: 'warning' };
    }
    
    // Verificar si está vencido (considerando si el moratorio fue perdonado)
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    
    if (moratorioInfo.diasAtraso > 0 && moratorioInfo.activo && !moratorioInfo.perdonado) {
      return { estado: 'vencido', label: 'Vencido', color: 'error' };
    }
    
    return { estado: 'pendiente', label: 'Pendiente', color: 'primary' };
  },

  // Verificar si puede abonarse
  puedeAbonar: (pago) => {
    return !pago.pagado && pago.estadoPago !== 'completo';
  },

  // Calcular progreso del pago
  calcularProgreso: (pago) => {
    const montoTotal = pago.monto;
    const montoAbonado = pago.montoAbonado || 0;
    return Math.round((montoAbonado / montoTotal) * 100);
  },

  // 🔧 FORMATEAR RESUMEN PARA UI
  formatearResumenPago: (pago) => {
    const detalles = pagoService.obtenerDetallesPago(pago);
    
    const items = [
      {
        label: 'Monto Original',
        valor: pagoService.formatearMoneda(detalles.montoOriginal),
        color: 'primary'
      }
    ];

    if (detalles.montoAbonado > 0) {
      items.push({
        label: 'Ya Abonado',
        valor: pagoService.formatearMoneda(detalles.montoAbonado),
        color: 'success'
      });
    }

    if (detalles.saldoCapital > 0) {
      items.push({
        label: 'Saldo Capital',
        valor: pagoService.formatearMoneda(detalles.saldoCapital),
        color: 'warning'
      });
    }

    // 🔧 SOLO MOSTRAR MORATORIO SI ESTÁ ACTIVO Y NO FUE PERDONADO
    if (detalles.moratorio.montoMoratorio > 0 && detalles.moratorio.activo && !detalles.moratorio.perdonado) {
      items.push({
        label: `Moratorio (${detalles.moratorio.diasAtraso} días)`,
        valor: pagoService.formatearMoneda(detalles.moratorio.montoMoratorio),
        color: 'error'
      });
    }

    // 🔧 MOSTRAR SI EL MORATORIO FUE PERDONADO
    if (detalles.moratorio.perdonado) {
      items.push({
        label: 'Moratorio Quitado',
        valor: '✓ Por administración',
        color: 'success'
      });
    }

    items.push({
      label: 'TOTAL A PAGAR',
      valor: pagoService.formatearMoneda(detalles.saldoTotal),
      color: 'primary',
      destacado: true
    });

    return {
      titulo: `Pago #${pago.numeroPago}`,
      cliente: pago.prestamo?.cliente?.nombre || 'Cliente',
      items: items,
      detalles: detalles
    };
  },

  // 🔧 VERIFICAR SI PUEDE GESTIONAR MORATORIO
  puedeGestionarMoratorio: (pago) => {
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    return !pago.pagado && moratorioInfo.existe && moratorioInfo.activo;
  },

  // 🔧 VERIFICAR SI PUEDE APLICAR MORATORIO
  puedeAplicarMoratorio: (pago) => {
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    const fechaVencimiento = new Date(pago.fechaVencimiento);
    const fechaActual = new Date();
    const estaVencido = fechaActual > fechaVencimiento;
    
    return !pago.pagado && estaVencido && !moratorioInfo.existe;
  },

  // 🔧 FUNCIÓN DE DEBUG - Para ayudar a identificar problemas
  debugPago: (pago) => {
    const moratorioInfo = pagoService.obtenerInfoMoratorio(pago);
    const saldoTotal = pagoService.calcularSaldoTotal(pago);
    
    console.group(`🔍 DEBUG Pago #${pago.numeroPago}`);
    console.log('📋 Datos del pago:', {
      _id: pago._id,
      monto: pago.monto,
      montoAbonado: pago.montoAbonado,
      saldoPendiente: pago.saldoPendiente,
      pagado: pago.pagado,
      estadoPago: pago.estadoPago
    });
    console.log('⚠️ Moratorio info:', moratorioInfo);
    console.log('💰 Saldo total calculado:', saldoTotal);
    console.log('📊 Backend saldoTotalConMoratorio:', pago.saldoTotalConMoratorio);
    console.groupEnd();
    
    return {
      moratorioInfo,
      saldoTotal,
      backendSaldo: pago.saldoTotalConMoratorio
    };
  }
};