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
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  CircularProgress
} from '@mui/material';
import {
  AccountBalance,
  Add,
  AttachMoney,
  TrendingUp,
  People,
  Lock,
  LockOpen,
  Refresh,
  Assessment
} from '@mui/icons-material';
import DashboardLayout from '../organisms/DashboardLayout';
import { cajaService } from '../../api/cajaService';
import { trabajadorService } from '../../api/trabajadorService';

const CajaPage = () => {
  const [loading, setLoading] = useState(true);
  const [cajaActual, setCajaActual] = useState(null);
  const [balance, setBalance] = useState(null);
  const [asignacionesHoy, setAsignacionesHoy] = useState([]);
  const [movimientosRecientes, setMovimientosRecientes] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [openCrearCaja, setOpenCrearCaja] = useState(false);
  const [openAsignar, setOpenAsignar] = useState(false);
  const [historialCajas, setHistorialCajas] = useState(null);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [filtroHistorial, setFiltroHistorial] = useState({
    año: null,
    limit: 12
  });
  
  // Estados para formularios
  const [nuevaCaja, setNuevaCaja] = useState({
    mes: new Date().getMonth() + 1,
    año: new Date().getFullYear(),
    montoInicial: ''
  });
  
  const [nuevaAsignacion, setNuevaAsignacion] = useState({
    trabajadorId: '',
    monto: '',
    notas: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);


  useEffect(() => {
    if (tabValue === 2) {
      cargarHistorial();
    }
  }, [tabValue]); // ✅ SOLO tabValue

  
  useEffect(() => {
    if (tabValue === 2 && historialCajas) { 
      cargarHistorial();
    }
  }, [filtroHistorial]); // ✅ SOLO filtroHistorial

  const cargarDatos = async () => {
  try {
    setLoading(true);
    console.log('🔄 Iniciando carga de datos...');
    
    // Intentar cargar caja actual
    try {
      console.log('📦 Cargando caja actual...');
      const cajaData = await cajaService.getCajaActual();
      console.log('✅ Respuesta completa del servidor:', cajaData);
      
      // ✅ AJUSTAR ACCESO A LA ESTRUCTURA DE RESPUESTA
      if (cajaData.success && cajaData.data) {
        setCajaActual(cajaData.data.caja);
        setBalance(cajaData.data.balance);
        console.log('✅ Caja cargada exitosamente:', cajaData.data.caja);
      } else {
        // Formato antiguo (por compatibilidad)
        setCajaActual(cajaData.caja);
        setBalance(cajaData.balance);
        console.log('✅ Caja cargada (formato legacy):', cajaData.caja);
      }
      
      // Cargar asignaciones del día
      try {
        const asignacionesData = await cajaService.getAsignacionesDelDia();
        setAsignacionesHoy(asignacionesData.asignaciones || []);
      } catch (asigError) {
        console.log('⚠️ Error cargando asignaciones:', asigError.message);
        setAsignacionesHoy([]);
      }
      
      // Cargar movimientos recientes
      const cajaId = cajaData.data?.caja?._id || cajaData.caja?._id;
      if (cajaId) {
        try {
          const movimientosData = await cajaService.getMovimientos(cajaId, {
            fechaInicio: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString()
          });
          setMovimientosRecientes(movimientosData.movimientos?.slice(0, 10) || []);
        } catch (movError) {
          console.log('⚠️ Error cargando movimientos:', movError.message);
          setMovimientosRecientes([]);
        }
      }
      
    } catch (cajaError) {
      console.log('❌ Error al cargar caja:', cajaError);
      
      // Manejar específicamente el caso de "no hay caja"
      if (cajaError.code === 'NO_CAJA_FOUND' || 
          cajaError.response?.data?.code === 'NO_CAJA_FOUND' ||
          cajaError.message?.includes('No hay caja abierta')) {
        
        console.log('📝 No hay caja abierta para este mes');
        
        // Limpiar estados
        setCajaActual(null);
        setBalance(null);
        setAsignacionesHoy([]);
        setMovimientosRecientes([]);
        
        // Mostrar diálogo para crear caja automáticamente
        console.log('🏗️ Mostrando diálogo para crear caja');
        setOpenCrearCaja(true);
        
      } else {
        // Error inesperado
        console.error('💥 Error inesperado:', cajaError);
        alert(`Error al cargar datos: ${cajaError.message}`);
      }
    }
    
    // Siempre cargar trabajadores
    try {
      console.log('👥 Cargando trabajadores...');
      const trabajadoresData = await trabajadorService.getTrabajadores();
      console.log('✅ Trabajadores cargados:', trabajadoresData?.length);
      setTrabajadores(trabajadoresData?.filter(t => t.activo) || []);
    } catch (trabError) {
      console.error('❌ Error cargando trabajadores:', trabError);
      setTrabajadores([]);
    }
    
  } catch (error) {
    console.error('💥 Error general cargando datos:', error);
    alert('Error general al cargar datos de caja');
  } finally {
    setLoading(false);
    console.log('✅ Carga de datos completada');
  }
};

  // ✅ FUNCIÓN PARA CARGAR HISTORIAL
  const cargarHistorial = async () => {
    try {
      setLoadingHistorial(true);
      console.log('📚 Cargando historial de cajas...');
      console.log('🔍 Filtros:', filtroHistorial);
      
      const data = await cajaService.getHistorialDetallado(
        filtroHistorial.año,
        filtroHistorial.limit
      );
      
      console.log('✅ Historial cargado:', data);
      console.log('📊 Cantidad de cajas:', data?.historial?.length);
      
      setHistorialCajas(data);
      
    } catch (error) {
      console.error('❌ Error al cargar historial:', error);
      console.error('❌ Detalle:', error.response?.data || error.message);
      alert('Error al cargar historial: ' + error.message);
    } finally {
      setLoadingHistorial(false);
    }
  };

  const handleCrearCaja = async () => {
  try {
    console.log('🏗️ Iniciando creación de caja...');
    console.log('📝 Datos a enviar:', nuevaCaja);
    
    // Validaciones
    if (!nuevaCaja.montoInicial || parseFloat(nuevaCaja.montoInicial) <= 0) {
      alert('El monto inicial debe ser mayor a 0');
      return;
    }
    
    if (!nuevaCaja.mes || !nuevaCaja.año) {
      alert('Mes y año son requeridos');
      return;
    }
    
    console.log('📡 Enviando petición de creación...');
    
    const resultado = await cajaService.crearCaja(
      parseInt(nuevaCaja.mes),
      parseInt(nuevaCaja.año),
      parseFloat(nuevaCaja.montoInicial)
    );
    
    console.log('✅ Respuesta completa del servidor:', resultado);
    console.log('📋 Caja creada:', resultado?.caja);
    console.log('🔍 Status de la caja:', resultado?.caja?.status);
    console.log('🔍 Mes:', resultado?.caja?.mes);
    console.log('🔍 Año:', resultado?.caja?.año);
    
    // Cerrar diálogo
    setOpenCrearCaja(false);
    
    // Limpiar formulario
    setNuevaCaja({
      mes: new Date().getMonth() + 1,
      año: new Date().getFullYear(),
      montoInicial: ''
    });
    
    // ✅ LIMPIAR Y ESPERAR
    console.log('🧹 Limpiando estados...');
    setCajaActual(null);
    setBalance(null);
    setAsignacionesHoy([]);
    setMovimientosRecientes([]);
    
    console.log('⏳ Esperando 1 segundo antes de recargar...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('🔄 Iniciando recarga de datos...');
    console.log('📅 Fecha actual del sistema:', {
      mes: new Date().getMonth() + 1,
      año: new Date().getFullYear()
    });
    
    await cargarDatos();
    
    console.log('🎯 Estado después de cargar:');
    console.log('  - cajaActual:', cajaActual);
    console.log('  - balance:', balance);
    
    alert('✅ Caja creada exitosamente');
    
  } catch (error) {
    console.error('❌ Error al crear caja:', error);
    console.error('📋 Detalles:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    let mensaje = 'Error desconocido al crear caja';
    
    if (error.response?.data?.message) {
      mensaje = error.response.data.message;
    } else if (error.message) {
      mensaje = error.message;
    }
    
    alert(`❌ Error al crear caja: ${mensaje}`);
  }
};
  const handleAsignarDinero = async () => {
    try {
      if (!nuevaAsignacion.trabajadorId || !nuevaAsignacion.monto) {
        alert('Complete todos los campos requeridos');
        return;
      }
      
      // Validar que hay suficiente dinero disponible
      const montoAsignar = parseFloat(nuevaAsignacion.monto);
      if (balance && montoAsignar > balance.montoDisponible) {
        alert(`No hay suficiente dinero disponible. Disponible: ${cajaService.formatearMoneda(balance.montoDisponible)}`);
        return;
      }
      
      console.log('💰 Asignando dinero:', { 
        trabajadorId: nuevaAsignacion.trabajadorId, 
        monto: montoAsignar,
        disponibleAntes: balance?.montoDisponible 
      });
      
      // Asignar dinero
      await cajaService.asignarDinero(
        nuevaAsignacion.trabajadorId,
        montoAsignar,
        nuevaAsignacion.notas
      );
      
      console.log('✅ Dinero asignado, actualizando balance...');
      
      // Actualizar balance INMEDIATAMENTE desde el servidor
      const cajaData = await cajaService.getCajaActual();
      console.log('📊 Nuevo balance recibido:', cajaData.balance);
      
      // Forzar actualización del estado
      setBalance(cajaData.balance);
      setCajaActual(cajaData.caja);
      
      // Actualizar asignaciones del día también
      const asignacionesData = await cajaService.getAsignacionesDelDia();
      setAsignacionesHoy(asignacionesData.asignaciones || []);
      
      console.log('✅ Estados actualizados, disponible ahora:', cajaData.balance.montoDisponible);
      
      // Limpiar formulario
      setNuevaAsignacion({ trabajadorId: '', monto: '', notas: '' });
      
      alert('Dinero asignado exitosamente');
      
    } catch (error) {
      console.error('❌ Error al asignar dinero:', error);
      alert('Error al asignar dinero: ' + error.message);
    }
  };

  const handleCerrarCaja = async () => {
    if (!window.confirm('¿Está seguro de cerrar la caja del mes? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      await cajaService.cerrarCaja(cajaActual._id);
      alert('Caja cerrada exitosamente');
      cargarDatos();
    } catch (error) {
      alert('Error al cerrar caja: ' + error.message);
    }
  };

  const getColorEstado = (status) => {
    switch (status) {
      case 'abierta': return 'success';
      case 'cerrada': return 'error';
      case 'auditoria': return 'warning';
      default: return 'default';
    }
  };

  return (
    <DashboardLayout>
      <Container maxWidth="lg">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Gestión de Caja
            </Typography>
            {cajaActual && (
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle1" color="textSecondary">
                  {cajaActual.periodo}
                </Typography>
                <Chip
                  label={cajaActual.status}
                  color={getColorEstado(cajaActual.status)}
                  size="small"
                  icon={cajaActual.status === 'abierta' ? <LockOpen /> : <Lock />}
                />
              </Box>
            )}
          </Box>
          <Box display="flex" gap={2}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={cargarDatos}
            >
              Actualizar
            </Button>
            {cajaActual?.status === 'abierta' && (
              <>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Add />}
                  onClick={() => setOpenAsignar(true)}
                >
                  Asignar Dinero
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<Lock />}
                  onClick={handleCerrarCaja}
                >
                  Cerrar Caja
                </Button>
              </>
            )}
          </Box>
        </Box>

       {/* Mensaje cuando no hay caja O está cerrada + Botón manual */}
{(!cajaActual || cajaActual?.status === 'cerrada') && !loading && (
  <Alert 
    severity={cajaActual?.status === 'cerrada' ? 'info' : 'warning'} 
    sx={{ mb: 3 }}
  >
    {cajaActual?.status === 'cerrada' 
      ? `La caja de ${cajaActual.periodo} está cerrada. Crea una nueva caja para continuar.`
      : 'No hay una caja abierta para este mes. Crea una nueva caja para comenzar.'
    }
    <Button
      variant="contained"
      startIcon={<Add />}
      onClick={() => setOpenCrearCaja(true)}
      sx={{ ml: 2 }}
    >
      {cajaActual?.status === 'cerrada' ? 'Crear Nueva Caja' : 'Crear Caja'}
    </Button>
  </Alert>
)}


        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Tarjetas de Resumen Simplificadas */}
{balance && (
  <Grid container spacing={3} mb={3}>
    <Grid item xs={12} sm={6} md={3}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography color="textSecondary" gutterBottom variant="subtitle2">
                Monto Inicial
              </Typography>
              <Typography variant="h5">
                {cajaService.formatearMoneda(balance.montoInicial)}
              </Typography>
            </Box>
            <AccountBalance color="primary" />
          </Box>
        </CardContent>
      </Card>
    </Grid>
    
    <Grid item xs={12} sm={6} md={3}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography color="textSecondary" gutterBottom variant="subtitle2">
                Monto Actual
              </Typography>
              <Typography variant="h5" color={balance.ganancia >= 0 ? "success.main" : "error.main"}>
                {cajaService.formatearMoneda(balance.montoActual)}
              </Typography>
            </Box>
            <AttachMoney color={balance.ganancia >= 0 ? "success" : "error"} />
          </Box>
        </CardContent>
      </Card>
    </Grid>
    
    <Grid item xs={12} sm={6} md={3}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography color="textSecondary" gutterBottom variant="subtitle2">
                Ganancia/Pérdida
              </Typography>
              <Typography variant="h5" color={balance.ganancia >= 0 ? "success.main" : "error.main"}>
                {balance.ganancia >= 0 ? '+' : ''}
                {cajaService.formatearMoneda(balance.ganancia)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {balance.porcentajeGanancia}%
              </Typography>
            </Box>
            <TrendingUp color={balance.ganancia >= 0 ? "success" : "error"} />
          </Box>
        </CardContent>
      </Card>
    </Grid>
    
    <Grid item xs={12} sm={6} md={3}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography color="textSecondary" gutterBottom variant="subtitle2">
                En la Calle
              </Typography>
              <Typography variant="h5" color="warning.main">
                {cajaService.formatearMoneda(balance.montoEnLaCalle)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Asignado pendiente
              </Typography>
            </Box>
            <People color="warning" />
          </Box>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
)}
            {/* Tabs */}
            <Paper sx={{ mb: 3 }}>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                <Tab label="Asignaciones del Día" />
                <Tab label="Movimientos Recientes" />
                 <Tab label="Historial de Cajas" /> {/* ✅ NUEVO TAB */}
              </Tabs>
            </Paper>

            {/* Contenido de Tabs */}
            {tabValue === 0 && (
              <Grid container spacing={3}>
                {asignacionesHoy.length === 0 ? (
                  <Grid item xs={12}>
                    <Alert severity="info">
                      No hay asignaciones para el día de hoy
                    </Alert>
                  </Grid>
                ) : (
                  <Grid item xs={12}>
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Trabajador</TableCell>
                            <TableCell align="right">Asignado</TableCell>
                            <TableCell align="right">Utilizado</TableCell>
                            <TableCell align="right">Recaudado</TableCell>
                            <TableCell align="right">Devuelto</TableCell>
                            <TableCell align="center">Estado</TableCell>
                            <TableCell align="center">Acciones</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {asignacionesHoy.map((asignacion) => {
                            const balance = asignacion.montoAsignado - 
                                          asignacion.montoUtilizado + 
                                          asignacion.montoRecaudado;
                            return (
                              <TableRow key={asignacion._id}>
                                <TableCell>{asignacion.trabajador?.nombreCompleto}</TableCell>
                                <TableCell align="right">
                                  {cajaService.formatearMoneda(asignacion.montoAsignado)}
                                </TableCell>
                                <TableCell align="right">
                                  {cajaService.formatearMoneda(asignacion.montoUtilizado)}
                                </TableCell>
                                <TableCell align="right">
                                  {cajaService.formatearMoneda(asignacion.montoRecaudado)}
                                </TableCell>
                                <TableCell align="right">
                                  {cajaService.formatearMoneda(asignacion.montoDevuelto)}
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    label={asignacion.status}
                                    color={asignacion.status === 'completado' ? 'success' : 'warning'}
                                    size="small"
                                  />
                                </TableCell>
                                <TableCell align="center">
                                  {(asignacion.status === 'pendiente' || asignacion.status === 'parcial') && (
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => {
                                        const monto = prompt(`Monto a devolver (Esperado: ${cajaService.formatearMoneda(balance)}):`);
                                        if (monto) {
                                          cajaService.procesarDevolucion(
                                            asignacion._id,
                                            parseFloat(monto),
                                            'Devolución del día'
                                          ).then(() => {
                                            alert('Devolución procesada');
                                            cargarDatos();
                                          }).catch(error => {
                                            alert('Error: ' + error.message);
                                          });
                                        }
                                      }}
                                    >
                                      Procesar Devolución
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                )}
              </Grid>
            )}

            {tabValue === 1 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Últimos Movimientos
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {movimientosRecientes.length === 0 ? (
                    <Alert severity="info">No hay movimientos recientes</Alert>
                  ) : (
                    movimientosRecientes.map((mov, index) => (
                      <Box key={index}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" py={1}>
                          <Box display="flex" alignItems="center" gap={2}>
                            <Chip
                              label={mov.tipo}
                              color={cajaService.getColorMovimiento(mov.tipo)}
                              size="small"
                            />
                            <Box>
                              <Typography variant="body1">
                                {mov.descripcion}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {cajaService.formatearFecha(mov.fecha)} - {cajaService.formatearHora(mov.fecha)}
                              </Typography>
                            </Box>
                          </Box>
                          <Box textAlign="right">
                            <Typography
                              variant="h6"
                              color={mov.tipo === 'ingreso' || mov.tipo === 'devolucion' ? 'success.main' : 'error.main'}
                            >
                              {mov.tipo === 'ingreso' || mov.tipo === 'devolucion' ? '+' : '-'}
                              {cajaService.formatearMoneda(Math.abs(mov.monto))}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              Balance: {cajaService.formatearMoneda(mov.balanceNuevo)}
                            </Typography>
                          </Box>
                        </Box>
                        {index < movimientosRecientes.length - 1 && <Divider />}
                      </Box>
                    ))
                  )}
                </CardContent>
              </Card>
            )}

            {tabValue === 2 && (
          <Grid container spacing={3}>
            {/* Filtros */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box display="flex" gap={2} alignItems="center">
                    <TextField
                      select
                      label="Filtrar por Año"
                      value={filtroHistorial.año || ''}
                      onChange={(e) => setFiltroHistorial({ 
                        ...filtroHistorial, 
                        año: e.target.value || null 
                      })}
                      sx={{ minWidth: 150 }}
                      size="small"
                    >
                      <MenuItem value="">Todos los años</MenuItem>
                      <MenuItem value={2025}>2025</MenuItem>
                      <MenuItem value={2024}>2024</MenuItem>
                      <MenuItem value={2023}>2023</MenuItem>
                    </TextField>
                    
                    <TextField
                      select
                      label="Mostrar últimas"
                      value={filtroHistorial.limit}
                      onChange={(e) => setFiltroHistorial({ 
                        ...filtroHistorial, 
                        limit: parseInt(e.target.value) 
                      })}
                      sx={{ minWidth: 150 }}
                      size="small"
                    >
                      <MenuItem value={6}>6 cajas</MenuItem>
                      <MenuItem value={12}>12 cajas</MenuItem>
                      <MenuItem value={24}>24 cajas</MenuItem>
                    </TextField>
                    
                    <Button
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={cargarHistorial}
                    >
                      Actualizar
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {loadingHistorial ? (
              <Grid item xs={12}>
                <Box display="flex" justifyContent="center" p={4}>
                  <CircularProgress />
                </Box>
              </Grid>
            ) : historialCajas ? (
              <>
                {/* Resumen General */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        📊 Resumen General
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Total de Cajas
                            </Typography>
                            <Typography variant="h5">
                              {historialCajas.resumen.totalCajas}
                            </Typography>
                            <Typography variant="caption" color="success.main">
                              {historialCajas.resumen.cajasAbiertas} abiertas
                            </Typography>
                          </Box>
                        </Grid>
                        
                        <Grid item xs={12} sm={6} md={3}>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Ganancia Total Acumulada
                            </Typography>
                            <Typography variant="h5" color="success.main">
                              {cajaService.formatearMoneda(historialCajas.resumen.gananciaTotalAcumulada)}
                            </Typography>
                          </Box>
                        </Grid>
                        
                        <Grid item xs={12} sm={6} md={3}>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Promedio Mensual
                            </Typography>
                            <Typography variant="h5">
                              {cajaService.formatearMoneda(historialCajas.resumen.promedioGananciaMensual)}
                            </Typography>
                          </Box>
                        </Grid>
                        
                        <Grid item xs={12} sm={6} md={3}>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Mejor Mes
                            </Typography>
                            <Typography variant="h6" color="primary">
                              {historialCajas.resumen.mejorMes?.periodo || 'N/A'}
                            </Typography>
                            <Typography variant="caption" color="success.main">
                              {historialCajas.resumen.mejorMes ? 
                                cajaService.formatearMoneda(historialCajas.resumen.mejorMes.financiero.ganancia) : 
                                'N/A'}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Tabla de Historial */}
                <Grid item xs={12}>
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Periodo</TableCell>
                          <TableCell align="center">Estado</TableCell>
                          <TableCell align="right">Monto Inicial</TableCell>
                          <TableCell align="right">Monto Final</TableCell>
                          <TableCell align="right">Ganancia</TableCell>
                          <TableCell align="right">% Ganancia</TableCell>
                          <TableCell align="center">Préstamos</TableCell>
                          <TableCell align="center">Pagos</TableCell>
                          <TableCell align="center">Días Operados</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {historialCajas.historial.map((caja) => (
                          <TableRow 
                            key={caja.id}
                            sx={{ 
                              backgroundColor: caja.status === 'abierta' ? 'action.hover' : 'inherit'
                            }}
                          >
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold">
                                {caja.periodo}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={caja.status}
                                color={getColorEstado(caja.status)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell align="right">
                              {cajaService.formatearMoneda(caja.financiero.montoInicial)}
                            </TableCell>
                            <TableCell align="right">
                              {cajaService.formatearMoneda(caja.financiero.montoFinal)}
                            </TableCell>
                            <TableCell align="right">
                              <Typography
                                color={caja.financiero.ganancia >= 0 ? 'success.main' : 'error.main'}
                                fontWeight="bold"
                              >
                                {caja.financiero.ganancia >= 0 ? '+' : ''}
                                {cajaService.formatearMoneda(caja.financiero.ganancia)}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Chip
                                label={`${caja.financiero.porcentajeGanancia}%`}
                                color={caja.financiero.porcentajeGanancia >= 0 ? 'success' : 'error'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell align="center">
                              {caja.actividad.prestamosCreados}
                            </TableCell>
                            <TableCell align="center">
                              {caja.actividad.pagosCobrados}
                            </TableCell>
                            <TableCell align="center">
                              {caja.fechas.diasOperados || 
                                <Chip label="Abierta" color="success" size="small" />}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                {/* Comparativas */}
                {historialCajas.comparativa.length > 0 && (
                  <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          📈 Comparativa Entre Meses
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {historialCajas.comparativa.slice(0, 5).map((comp, index) => (
                          <Box key={index} sx={{ mb: 2 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="body2">
                                <strong>{comp.periodoActual}</strong> vs {comp.periodoAnterior}
                              </Typography>
                              <Chip
                                label={comp.tendencia.ganancia}
                                color={comp.tendencia.ganancia === 'subida' ? 'success' : 'error'}
                                size="small"
                                icon={<TrendingUp />}
                              />
                            </Box>
                            <Box display="flex" gap={2} mt={1}>
                              <Typography variant="caption" color="textSecondary">
                                Ganancia: 
                                <span style={{ 
                                  color: comp.diferencias.ganancia >= 0 ? 'green' : 'red',
                                  fontWeight: 'bold',
                                  marginLeft: 4
                                }}>
                                  {comp.diferencias.ganancia >= 0 ? '+' : ''}
                                  {cajaService.formatearMoneda(comp.diferencias.ganancia)}
                                </span>
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                Préstamos: 
                                <span style={{ fontWeight: 'bold', marginLeft: 4 }}>
                                  {comp.diferencias.prestamos >= 0 ? '+' : ''}
                                  {comp.diferencias.prestamos}
                                </span>
                              </Typography>
                            </Box>
                            {index < historialCajas.comparativa.slice(0, 5).length - 1 && (
                              <Divider sx={{ mt: 2 }} />
                            )}
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </>
            ) : (
              <Grid item xs={12}>
                <Alert severity="info">
                  No hay historial de cajas disponible
                </Alert>
              </Grid>
            )}
          </Grid>
        )}

          </>
        )}

        {/* Dialog Crear Caja */}
        <Dialog open={openCrearCaja} onClose={() => setOpenCrearCaja(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Crear Nueva Caja Mensual
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                select
                label="Mes"
                value={nuevaCaja.mes}
                onChange={(e) => setNuevaCaja({ ...nuevaCaja, mes: e.target.value })}
                fullWidth
              >
                {[
                  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
                ].map((mes, index) => (
                  <MenuItem key={index + 1} value={index + 1}>
                    {mes}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Año"
                type="number"
                value={nuevaCaja.año}
                onChange={(e) => setNuevaCaja({ ...nuevaCaja, año: e.target.value })}
                fullWidth
              />
              <TextField
                label="Monto Inicial"
                type="number"
                value={nuevaCaja.montoInicial}
                onChange={(e) => setNuevaCaja({ ...nuevaCaja, montoInicial: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: '$'
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCrearCaja(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCrearCaja} variant="contained" color="primary">
              Crear Caja
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog Asignar Dinero */}
        <Dialog open={openAsignar} onClose={() => setOpenAsignar(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Asignar Dinero a Trabajador
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                select
                label="Trabajador"
                value={nuevaAsignacion.trabajadorId}
                onChange={(e) => setNuevaAsignacion({ ...nuevaAsignacion, trabajadorId: e.target.value })}
                fullWidth
              >
                {trabajadores.map((trabajador) => (
                  <MenuItem key={trabajador._id} value={trabajador._id}>
                    {trabajador.nombreCompleto}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Monto a Asignar"
                type="number"
                value={nuevaAsignacion.monto}
                onChange={(e) => setNuevaAsignacion({ ...nuevaAsignacion, monto: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: '$'
                }}
              />
              <TextField
                label="Notas (opcional)"
                multiline
                rows={3}
                value={nuevaAsignacion.notas}
                onChange={(e) => setNuevaAsignacion({ ...nuevaAsignacion, notas: e.target.value })}
                fullWidth
              />
              {balance && (
                <Alert severity="info">
                  Monto disponible en caja: {cajaService.formatearMoneda(balance.montoDisponible)}
                </Alert>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAsignar(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAsignarDinero} variant="contained" color="primary">
              Asignar
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </DashboardLayout>
  );
};

export default CajaPage;