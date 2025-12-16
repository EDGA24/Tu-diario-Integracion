import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Divider,
  List,
  ListItem,
  ListItemText,
  LinearProgress
} from '@mui/material';
import {
  AccountBalance,
  Add,
  AttachMoney,
  Assignment,
  CheckCircle,
  Warning,
  Refresh,
  Today
} from '@mui/icons-material';
import DashboardLayout from '../organisms/DashboardLayout';
import { cajaService } from '../../api/cajaService';
import { trabajadorService } from '../../api/trabajadorService';

const DashboardTrabajador = () => {
  const [loading, setLoading] = useState(true);
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState('');
  const [trabajadores, setTrabajadores] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [estadoSistema, setEstadoSistema] = useState(null);
  const [openCerrarDia, setOpenCerrarDia] = useState(false);
  const [resumenCierre, setResumenCierre] = useState(null);
  
  const [formCierre, setFormCierre] = useState({
    montoDevuelto: '',
    observaciones: ''
  });

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  useEffect(() => {
    if (trabajadorSeleccionado) {
      cargarDashboardTrabajador();
    }
  }, [trabajadorSeleccionado]);

  const cargarDatosIniciales = async () => {
    try {
      console.log('🔄 Cargando datos iniciales...');
      
      
      const trabajadoresData = await trabajadorService.getTrabajadores();
      setTrabajadores(trabajadoresData?.filter(t => t.activo) || []);
      
    
      try {
        const estadoData = await cajaService.validarEstadoSistema();
        setEstadoSistema(estadoData);
        console.log('✅ Estado del sistema:', estadoData);
      } catch (error) {
        console.log('⚠️ Error cargando estado del sistema:', error.message);
        setEstadoSistema({ 
          sistemaOperativo: false, 
          mensaje: 'Error al verificar estado del sistema' 
        });
      }
      
    } catch (error) {
      console.error('❌ Error cargando datos iniciales:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarDashboardTrabajador = async () => {
    if (!trabajadorSeleccionado) return;
    
    try {
      console.log(`📊 Cargando dashboard para trabajador: ${trabajadorSeleccionado}`);
      
      const dashboardData = await cajaService.getDashboardTrabajador(trabajadorSeleccionado);
      setDashboard(dashboardData);
      
      console.log('✅ Dashboard cargado:', dashboardData);
      
    } catch (error) {
      console.error('❌ Error cargando dashboard:', error);
      setDashboard({
        tieneAsignacion: false,
        mensaje: error.message || 'Error al cargar dashboard'
      });
    }
  };

  const handleValidarPrestamo = async () => {
    if (!trabajadorSeleccionado) {
      alert('Selecciona un trabajador primero');
      return;
    }
    
    const monto = prompt('Monto del préstamo a validar:');
    if (!monto) return;
    
    try {
      console.log('✅ Validando préstamo...');
      const validacion = await cajaService.validarTrabajadorParaPrestamo(
        trabajadorSeleccionado, 
        parseFloat(monto)
      );
      
      console.log('🔍 Resultado validación:', validacion);
      
      if (validacion.valido) {
        alert(`✅ Validación exitosa!\n\nTrabajador: ${validacion.trabajador?.nombreCompleto}\nDisponible: $${validacion.disponible}\nPréstamo: $${monto}`);
      } else {
        alert(`❌ Validación fallida!\n\nMotivo: ${validacion.mensaje}\nDisponible: $${validacion.disponible}\nFaltante: $${validacion.faltante}`);
      }
      
    } catch (error) {
      console.error('❌ Error validando préstamo:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleAbrirCierreDia = async () => {
  if (!trabajadorSeleccionado) return;
  
  try {
    console.log('📋 Obteniendo resumen de cierre...');
    const resumenData = await cajaService.getResumenCierreDiario(trabajadorSeleccionado);
    setResumenCierre(resumenData);
    
    // ✅ REDONDEAR EL MONTO ESPERADO A 2 DECIMALES
    const montoEsperado = resumenData.resumen?.montoEsperadoDevolucion || 0;
    const montoRedondeado = Math.round(montoEsperado * 100) / 100;
    
    // Pre-llenar el monto esperado REDONDEADO
    setFormCierre({
      montoDevuelto: montoRedondeado.toFixed(2), // ✅ Forzar 2 decimales
      observaciones: ''
    });
    
    setOpenCerrarDia(true);
    
  } catch (error) {
    console.error('❌ Error obteniendo resumen:', error);
    alert(`Error: ${error.message}`);
  }
};

  const handleCerrarDia = async () => {
    if (!trabajadorSeleccionado || !formCierre.montoDevuelto) {
      alert('Complete todos los campos requeridos');
      return;
    }
    
    try {
      console.log('🔒 Cerrando día del trabajador...');
      
      const resultado = await cajaService.cerrarDiaTrabajador(
        trabajadorSeleccionado,
        parseFloat(formCierre.montoDevuelto),
        formCierre.observaciones
      );
      
      console.log('✅ Día cerrado:', resultado);
      
      alert(`✅ Día cerrado exitosamente!\n\nGanancia: $${resultado.resumen?.ganancia}\nDiferencia: $${resultado.resumen?.diferencia}`);
      
      setOpenCerrarDia(false);
      setFormCierre({ montoDevuelto: '', observaciones: '' });
      
      // Recargar dashboard
      cargarDashboardTrabajador();
      
    } catch (error) {
      console.error('❌ Error cerrando día:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <div>Cargando...</div>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Container maxWidth="lg">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            🧪 Prueba del Flujo de Caja Mejorado
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={cargarDatosIniciales}
          >
            Actualizar
          </Button>
        </Box>

        {/* Estado del Sistema */}
        {estadoSistema && (
          <Alert 
            severity={estadoSistema.sistemaOperativo ? 'success' : 'error'} 
            sx={{ mb: 3 }}
          >
            <Typography variant="h6" gutterBottom>
              Estado del Sistema: {estadoSistema.sistemaOperativo ? '✅ Operativo' : '❌ No Operativo'}
            </Typography>
            <Typography variant="body2">
              {estadoSistema.mensaje}
            </Typography>
            
            {estadoSistema.sistemaOperativo && estadoSistema.caja && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2">
                  📦 Caja: {estadoSistema.caja.periodo} - {estadoSistema.caja.status}
                </Typography>
                <Typography variant="body2">
                  💰 Disponible: {formatCurrency(estadoSistema.caja.balance?.montoDisponible || 0)}
                </Typography>
                <Typography variant="body2">
                  📊 Actividad hoy: {estadoSistema.actividadHoy?.asignaciones || 0} asignaciones, {estadoSistema.actividadHoy?.prestamos || 0} préstamos, {estadoSistema.actividadHoy?.pagos || 0} pagos
                </Typography>
              </Box>
            )}
            
            {estadoSistema.alertas?.length > 0 && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" color="warning.main">
                  ⚠️ Alertas: {estadoSistema.alertas.join(', ')}
                </Typography>
              </Box>
            )}
          </Alert>
        )}

        {/* Selección de Trabajador */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Seleccionar Trabajador para Prueba
            </Typography>
            <TextField
              select
              fullWidth
              label="Trabajador"
              value={trabajadorSeleccionado}
              onChange={(e) => setTrabajadorSeleccionado(e.target.value)}
              sx={{ mb: 2 }}
            >
              <MenuItem value="">Seleccionar trabajador...</MenuItem>
              {trabajadores.map((trabajador) => (
                <MenuItem key={trabajador._id} value={trabajador._id}>
                  {trabajador.nombreCompleto}
                </MenuItem>
              ))}
            </TextField>
            
            {trabajadorSeleccionado && (
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleValidarPrestamo}
                >
                  Validar Préstamo
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Today />}
                  onClick={handleAbrirCierreDia}
                >
                  Cerrar Día
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={cargarDashboardTrabajador}
                >
                  Actualizar Dashboard
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Dashboard del Trabajador */}
        {dashboard && (
          <Grid container spacing={3}>
            {dashboard.tieneAsignacion ? (
              <>
                {/* Información del Trabajador */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        👤 {dashboard.trabajador?.nombreCompleto}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        📅 Fecha: {new Date(dashboard.fecha).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        📦 Caja: {dashboard.caja?.periodo}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Balance de Caja */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        💰 Balance de Asignación
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography>Asignado:</Typography>
                          <Typography fontWeight={600}>
                            {formatCurrency(dashboard.caja?.balance?.montoAsignado || 0)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography>Utilizado:</Typography>
                          <Typography color="warning.main" fontWeight={600}>
                            {formatCurrency(dashboard.caja?.balance?.montoUtilizado || 0)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography>Disponible:</Typography>
                          <Typography color="success.main" fontWeight={600}>
                            {formatCurrency(dashboard.caja?.balance?.montoDisponible || 0)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography>Recaudado:</Typography>
                          <Typography color="info.main" fontWeight={600}>
                            {formatCurrency(dashboard.caja?.balance?.montoRecaudado || 0)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      {/* Barra de progreso */}
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Utilización: {dashboard.caja?.balance?.porcentajeUtilizado || 0}%
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={parseFloat(dashboard.caja?.balance?.porcentajeUtilizado || 0)} 
                          sx={{ mt: 1 }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Estados y Capacidades */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        ⚡ Estados y Capacidades
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography>Puede crear préstamos:</Typography>
                          <Chip
                            label={dashboard.status?.puedeCrearPrestamos ? 'SÍ' : 'NO'}
                            color={dashboard.status?.puedeCrearPrestamos ? 'success' : 'error'}
                            size="small"
                          />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography>Puede cobrar:</Typography>
                          <Chip
                            label={dashboard.status?.puedeCobrar ? 'SÍ' : 'NO'}
                            color={dashboard.status?.puedeCobrar ? 'success' : 'error'}
                            size="small"
                          />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography>Requiere cierre:</Typography>
                          <Chip
                            label={dashboard.status?.requiereCierre ? 'SÍ' : 'NO'}
                            color={dashboard.status?.requiereCierre ? 'warning' : 'success'}
                            size="small"
                          />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Actividad del Día */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        📊 Actividad del Día
                      </Typography>
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" gutterBottom>
                            💳 Préstamos Creados
                          </Typography>
                          <Typography variant="h4" color="primary">
                            {dashboard.actividad?.prestamosCreados?.cantidad || 0}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total: {formatCurrency(dashboard.actividad?.prestamosCreados?.montoTotal || 0)}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" gutterBottom>
                            💰 Pagos Cobrados
                          </Typography>
                          <Typography variant="h4" color="success.main">
                            {dashboard.actividad?.pagosCobrados?.cantidad || 0}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total: {formatCurrency(dashboard.actividad?.pagosCobrados?.montoTotal || 0)}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </>
            ) : (
              <Grid item xs={12}>
                <Alert severity="warning">
                  {dashboard.mensaje || 'El trabajador no tiene asignación de caja para hoy'}
                </Alert>
              </Grid>
            )}
          </Grid>
        )}

        {/* Dialog Cerrar Día */}
        <Dialog open={openCerrarDia} onClose={() => setOpenCerrarDia(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            🔒 Cerrar Día - {resumenCierre?.asignacion?.trabajador}
          </DialogTitle>
          <DialogContent>
            {resumenCierre && (
              <Box sx={{ pt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  📊 Resumen del Día
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2">Asignado:</Typography>
                    <Typography variant="h6" color="primary">
                      {formatCurrency(resumenCierre.resumen?.montoAsignado || 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">Utilizado:</Typography>
                    <Typography variant="h6" color="warning.main">
                      {formatCurrency(resumenCierre.resumen?.montoUtilizado || 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">Recaudado:</Typography>
                    <Typography variant="h6" color="success.main">
                      {formatCurrency(resumenCierre.resumen?.montoRecaudado || 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">Debe Devolver:</Typography>
                    <Typography variant="h6" color="info.main">
                      {formatCurrency(resumenCierre.resumen?.montoEsperadoDevolucion || 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">Préstamos:</Typography>
                    <Typography variant="h6">
                      {resumenCierre.resumen?.prestamosRealizados || 0}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">Cobros:</Typography>
                    <Typography variant="h6">
                      {resumenCierre.resumen?.cobrosRealizados || 0}
                    </Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                <TextField
                  fullWidth
                  label="Monto Devuelto"
                  type="number"
                  value={formCierre.montoDevuelto}
                  onChange={(e) => setFormCierre({ ...formCierre, montoDevuelto: e.target.value })}
                  sx={{ mb: 2 }}
                  helperText={`Esperado: ${formatCurrency(resumenCierre.resumen?.montoEsperadoDevolucion || 0)}`}
                />

                <TextField
                  fullWidth
                  label="Observaciones"
                  multiline
                  rows={3}
                  value={formCierre.observaciones}
                  onChange={(e) => setFormCierre({ ...formCierre, observaciones: e.target.value })}
                  placeholder="Ej: Todo en orden, cliente satisfecho..."
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCerrarDia(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCerrarDia}
              variant="contained"
              color="primary"
              disabled={!formCierre.montoDevuelto}
            >
              Cerrar Día
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </DashboardLayout>
  );
};

export default DashboardTrabajador;