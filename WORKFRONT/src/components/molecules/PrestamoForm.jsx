import React, { useState, useEffect } from 'react';
import { Grid, Typography, Alert, Divider, Box, Paper, Chip } from '@mui/material';
import Input from '../atoms/Input';
import Select from '../atoms/Select';
import NumberInput from '../atoms/NumberInput';
import Button from '../atoms/Button';
import Card from '../atoms/Card';
import { prestamoService } from '../../api/prestamoService';
import { trabajadorService } from '../../api/trabajadorService';
import { cajaService } from '../../api/cajaService';

const PrestamoForm = ({ onSubmit, loading, error, clientes = [] }) => {
  const [formData, setFormData] = useState({
    clienteId: '',
    trabajadorId: '', // NUEVO: Campo obligatorio
    monto: '',
    tipoPrestamo: 'semanal',
    plazo: 12,
    fechaIngreso: new Date().toISOString().split('T')[0], // NUEVO: Fecha de inicio del préstamo (formato YYYY-MM-DD)
    configuracionDiaria: {
      plazoDias: 22,
      puedeRenovarEnDia: 19,
      porcentajeInteres: 20
    }
  });

  const [calculoPrestamo, setCalculoPrestamo] = useState(null);
  const [trabajadores, setTrabajadores] = useState([]);
  const [validacionTrabajador, setValidacionTrabajador] = useState(null);
  const [loadingValidacion, setLoadingValidacion] = useState(false);

  // Cargar trabajadores al montar el componente
  useEffect(() => {
    cargarTrabajadores();
  }, []);

  // Calcular préstamo cuando cambian los datos
  useEffect(() => {
    if (formData.monto && parseFloat(formData.monto) > 0) {
      const calculo = calcularPrestamoUnificado(
        parseFloat(formData.monto),
        parseInt(formData.plazo),
        formData.tipoPrestamo,
        formData.configuracionDiaria,
        formData.fechaIngreso // Pasar la fecha de ingreso
      );
      setCalculoPrestamo(calculo);
    } else {
      setCalculoPrestamo(null);
    }
  }, [formData.monto, formData.plazo, formData.tipoPrestamo, formData.configuracionDiaria, formData.fechaIngreso]);

  // Validar trabajador cuando cambia trabajador o monto
  useEffect(() => {
    if (formData.trabajadorId && formData.monto && parseFloat(formData.monto) > 0) {
      validarTrabajadorParaPrestamo();
    } else {
      setValidacionTrabajador(null);
    }
  }, [formData.trabajadorId, formData.monto]);

  const cargarTrabajadores = async () => {
    try {
      const trabajadoresData = await trabajadorService.getTrabajadores();
      setTrabajadores(trabajadoresData?.filter(t => t.activo) || []);
    } catch (error) {
      console.error('Error cargando trabajadores:', error);
    }
  };

  const validarTrabajadorParaPrestamo = async () => {
    if (!formData.trabajadorId || !formData.monto) return;

    try {
      setLoadingValidacion(true);
      const validacion = await cajaService.validarTrabajadorParaPrestamo(
        formData.trabajadorId,
        parseFloat(formData.monto)
      );
      setValidacionTrabajador(validacion);
    } catch (error) {
      console.error('Error validando trabajador:', error);
      setValidacionTrabajador({
        valido: false,
        mensaje: 'Error al validar trabajador'
      });
    } finally {
      setLoadingValidacion(false);
    }
  };

  const calcularPrestamoUnificado = (monto, plazo, tipoPrestamo, configDiaria, fechaIngreso) => {
    let montoTotal, interes, montoPorPeriodo, tasaInteres;

    if (tipoPrestamo === 'semanal') {
      interes = monto * 0.50;
      montoTotal = monto + interes;
      montoPorPeriodo = montoTotal / plazo;
      tasaInteres = '50%';
    } else {
      const porcentajeInteres = configDiaria.porcentajeInteres / 100;
      interes = monto * porcentajeInteres;
      montoTotal = monto + interes;
      montoPorPeriodo = montoTotal / plazo;
      tasaInteres = `${configDiaria.porcentajeInteres}%`;
    }

    // Usar la fecha de ingreso seleccionada por el usuario
    const fechaInicio = new Date(fechaIngreso + 'T00:00:00');
    const fechaTermino = new Date(fechaInicio);
    if (tipoPrestamo === 'semanal') {
      fechaTermino.setDate(fechaTermino.getDate() + (plazo * 7));
    } else {
      fechaTermino.setDate(fechaTermino.getDate() + plazo);
    }

    return {
      montoSolicitado: monto,
      interes,
      montoTotal,
      montoPorPeriodo,
      tasaInteres,
      tipoPrestamo,
      plazo,
      fechaIngreso: fechaInicio,
      fechaTermino,
      unidadTiempo: tipoPrestamo === 'semanal' ? 'semana' : 'día',
      puedeRenovarEn: tipoPrestamo === 'semanal' ? 11 : configDiaria.puedeRenovarEnDia
    };
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    
    if (field === 'tipoPrestamo') {
      const plazoPorDefecto = value === 'semanal' ? 12 : 22;
      setFormData({
        ...formData,
        [field]: value,
        plazo: plazoPorDefecto
      });
    } else if (field.includes('configuracionDiaria.')) {
      const nestedField = field.split('.')[1];
      setFormData({
        ...formData,
        configuracionDiaria: {
          ...formData.configuracionDiaria,
          [nestedField]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [field]: value
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Validaciones básicas
    if (!formData.clienteId || !formData.trabajadorId || !formData.monto || parseFloat(formData.monto) <= 0) {
      return;
    }

    // Validar que el trabajador sea válido
    if (!validacionTrabajador || !validacionTrabajador.valido) {
      alert('Selecciona un trabajador válido con fondos suficientes');
      return;
    }

    // Validaciones específicas por tipo
    if (formData.tipoPrestamo === 'diario' && (formData.plazo < 20 || formData.plazo > 24)) {
      alert('Para préstamos diarios, el plazo debe ser entre 20 y 24 días');
      return;
    }

    // Preparar datos para envío - INCLUIR trabajadorId y fechaIngreso
   const datosParaEnvio = {
  clienteId: formData.clienteId,
  trabajadorId: formData.trabajadorId,
  monto: parseFloat(formData.monto),
  tipoPrestamo: formData.tipoPrestamo,
  plazo: parseInt(formData.plazo),
  fechaIngreso: formData.fechaIngreso // NUEVO: Fecha de inicio del préstamo
};

console.log('🔍 Datos antes de enviar:', datosParaEnvio);
console.log('🔍 trabajadorId específicamente:', datosParaEnvio.trabajadorId);
console.log('🔍 fechaIngreso específicamente:', datosParaEnvio.fechaIngreso);

onSubmit(datosParaEnvio);
  };

  // Opciones para selectores
  const clientesOptions = clientes.map(cliente => ({
    value: cliente._id,
    label: `${cliente.nombre} - ${cliente.telefono}`
  }));

  const trabajadoresOptions = trabajadores.map(trabajador => ({
    value: trabajador._id,
    label: trabajador.nombreCompleto
  }));

  const tiposPrestamoOptions = [
    { value: 'semanal', label: 'Semanal (50% interés)' },
    { value: 'diario', label: 'Diario (20% interés)' }
  ];

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: '#1e3c72' }}>
          Nuevo Préstamo
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Datos del Préstamo */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Select
              label="Cliente"
              value={formData.clienteId}
              onChange={handleChange('clienteId')}
              options={clientesOptions}
              placeholder="Seleccionar cliente"
              required
            />
          </Grid>

          {/* NUEVO: Selector de trabajador - CAMPO OBLIGATORIO */}
          <Grid item xs={12} md={6}>
            <Select
              label="Trabajador que crea el préstamo *"
              value={formData.trabajadorId}
              onChange={handleChange('trabajadorId')}
              options={trabajadoresOptions}
              placeholder="Seleccionar trabajador"
              required
              helperText="Solo trabajadores con caja asignada pueden crear préstamos"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Select
              label="Tipo de Préstamo"
              value={formData.tipoPrestamo}
              onChange={handleChange('tipoPrestamo')}
              options={tiposPrestamoOptions}
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <NumberInput
              label="Monto a Prestar"
              prefix="$"
              value={formData.monto}
              onChange={handleChange('monto')}
              placeholder="0"
              min={100}
              max={100000}
              step={100}
              helperText="Monto mínimo: $100"
              required
            />
          </Grid>

          {/* NUEVO: Campo de fecha de ingreso del préstamo */}
          <Grid item xs={12} md={6}>
            <Input
              label="Fecha de Inicio del Préstamo"
              type="date"
              value={formData.fechaIngreso}
              onChange={handleChange('fechaIngreso')}
              required
              helperText="Selecciona la fecha en que se realizó el préstamo (puede ser del pasado)"
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <NumberInput
              label={`Plazo (${formData.tipoPrestamo === 'semanal' ? 'Semanas' : 'Días'})`}
              suffix={formData.tipoPrestamo === 'semanal' ? 'semanas' : 'días'}
              value={formData.plazo}
              onChange={handleChange('plazo')}
              min={formData.tipoPrestamo === 'semanal' ? 4 : 20}
              max={formData.tipoPrestamo === 'semanal' ? 52 : 24}
              step={1}
              helperText={
                formData.tipoPrestamo === 'semanal' 
                  ? 'Número de semanas para pagar'
                  : 'Entre 20 y 24 días'
              }
            />
          </Grid>

          {/* NUEVO: Validación de trabajador en tiempo real */}
          {formData.trabajadorId && formData.monto && (
            <Grid item xs={12}>
              {loadingValidacion ? (
                <Alert severity="info">
                  Validando fondos del trabajador...
                </Alert>
              ) : validacionTrabajador ? (
                <Alert 
                  severity={validacionTrabajador.valido ? 'success' : 'error'}
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6" gutterBottom>
                    {validacionTrabajador.valido ? '✅ Validación Exitosa' : '❌ Validación Fallida'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Trabajador:</strong> {validacionTrabajador.trabajador?.nombreCompleto || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mensaje:</strong> {validacionTrabajador.mensaje}
                  </Typography>
                  {validacionTrabajador.disponible !== undefined && (
                    <Typography variant="body2">
                      <strong>Disponible:</strong> ${validacionTrabajador.disponible.toLocaleString()}
                    </Typography>
                  )}
                  {validacionTrabajador.faltante > 0 && (
                    <Typography variant="body2" color="error">
                      <strong>Faltante:</strong> ${validacionTrabajador.faltante.toLocaleString()}
                    </Typography>
                  )}
                </Alert>
              ) : null}
            </Grid>
          )}

          {/* Configuración específica para préstamos diarios */}
          {formData.tipoPrestamo === 'diario' && (
            <>
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" sx={{ mb: 2, color: 'success.main' }}>
                  Configuración Préstamo Diario
                </Typography>
              </Grid>

              <Grid item xs={12} md={4}>
                <NumberInput
                  label="Porcentaje de Interés"
                  suffix="%"
                  value={formData.configuracionDiaria.porcentajeInteres}
                  onChange={handleChange('configuracionDiaria.porcentajeInteres')}
                  min={15}
                  max={30}
                  step={1}
                  helperText="Interés a aplicar sobre el monto"
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <NumberInput
                  label="Puede Renovar en Día"
                  value={formData.configuracionDiaria.puedeRenovarEnDia}
                  onChange={handleChange('configuracionDiaria.puedeRenovarEnDia')}
                  min={15}
                  max={22}
                  step={1}
                  helperText="A partir del día X puede renovar"
                />
              </Grid>
            </>
          )}
        </Grid>

        {/* Cálculo Automático */}
        {calculoPrestamo && (
          <>
            <Divider sx={{ my: 3 }} />
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 500, color: '#1e3c72' }}>
                Resumen del Préstamo
              </Typography>
              <Chip 
                label={calculoPrestamo.tipoPrestamo === 'semanal' ? 'SEMANAL' : 'DIARIO'}
                color={calculoPrestamo.tipoPrestamo === 'semanal' ? 'primary' : 'success'}
                size="small"
              />
            </Box>
            
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                backgroundColor: calculoPrestamo.tipoPrestamo === 'semanal' ? '#f8f9fa' : '#f0fdf4', 
                border: `1px solid ${calculoPrestamo.tipoPrestamo === 'semanal' ? '#e0e0e0' : '#bbf7d0'}`,
                borderRadius: 2,
                mb: 4 
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Box textAlign="center">
                    <Typography variant="h6" color="primary" fontWeight={600}>
                      ${calculoPrestamo.montoSolicitado.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Monto Prestado
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} md={3}>
                  <Box textAlign="center">
                    <Typography variant="h6" color="error" fontWeight={600}>
                      ${calculoPrestamo.interes.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Interés ({calculoPrestamo.tasaInteres})
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} md={3}>
                  <Box textAlign="center">
                    <Typography variant="h6" color="success.main" fontWeight={600}>
                      ${calculoPrestamo.montoTotal.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Total a Pagar
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} md={3}>
                  <Box textAlign="center">
                    <Typography variant="h6" color="info.main" fontWeight={600}>
                      ${Math.round(calculoPrestamo.montoPorPeriodo).toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Pago por {calculoPrestamo.unidadTiempo}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 2, p: 2, backgroundColor: 'white', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  <strong>Tipo:</strong> {calculoPrestamo.tipoPrestamo === 'semanal' ? 'Semanal' : 'Diario'} •
                  <strong> Plazo:</strong> {calculoPrestamo.plazo} {calculoPrestamo.unidadTiempo}s
                  {calculoPrestamo.tipoPrestamo === 'semanal' && ` (${calculoPrestamo.plazo * 7} días)`} •
                  <strong> Puede renovar:</strong> {calculoPrestamo.tipoPrestamo === 'semanal' ? `Semana ${calculoPrestamo.puedeRenovarEn}` : `Día ${calculoPrestamo.puedeRenovarEn}`} •
                  <strong> Inicia:</strong> {calculoPrestamo.fechaIngreso.toLocaleDateString('es-ES')} •
                  <strong> Termina:</strong> {calculoPrestamo.fechaTermino.toLocaleDateString('es-ES')}
                </Typography>
              </Box>

              {calculoPrestamo.tipoPrestamo === 'semanal' ? (
                <Alert severity="info" sx={{ mt: 2 }}>
                  💡 <strong>Comparación:</strong> Con préstamo diario serían ${(calculoPrestamo.montoSolicitado * 1.20).toLocaleString()} total en 22 días 
                  (ahorro de ${(calculoPrestamo.montoTotal - (calculoPrestamo.montoSolicitado * 1.20)).toLocaleString()})
                </Alert>
              ) : (
                <Alert severity="info" sx={{ mt: 2 }}>
                  💡 <strong>Comparación:</strong> Con préstamo semanal serían ${(calculoPrestamo.montoSolicitado * 1.50).toLocaleString()} total en 12 semanas 
                  (diferencia de +${((calculoPrestamo.montoSolicitado * 1.50) - calculoPrestamo.montoTotal).toLocaleString()})
                </Alert>
              )}
            </Paper>
          </>
        )}

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Button
              type="submit"
              loading={loading}
              disabled={
                loading || 
                !formData.clienteId || 
                !formData.trabajadorId || 
                !formData.monto || 
                parseFloat(formData.monto) <= 0 ||
                !validacionTrabajador ||
                !validacionTrabajador.valido
              }
              sx={{ 
                background: formData.tipoPrestamo === 'semanal' 
                  ? 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'
                  : 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)'
              }}
            >
              Crear Préstamo {formData.tipoPrestamo === 'semanal' ? 'Semanal' : 'Diario'}
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Button
              variant="outlined"
              onClick={() => window.history.back()}
            >
              Cancelar
            </Button>
          </Grid>
        </Grid>
      </form>
    </Card>
  );
};

export default PrestamoForm;