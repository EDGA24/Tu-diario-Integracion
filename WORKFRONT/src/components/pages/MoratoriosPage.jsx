import React, { useState, useEffect } from 'react';
import {  Box,  Card,CardContent,Typography,Button,
  Table,
  TableBody,TableCell,TableContainer,  TableHead,
  TableRow,Paper,Grid,
  Dialog,DialogTitle,DialogContent,
  DialogActions,TextField,Chip,
  Alert,CircularProgress, IconButton,Divider,Container,Stack
} from '@mui/material';
import {
  Warning as WarningIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { moratorioService } from '../../api/moratorioService';
import { useNavigate } from 'react-router-dom';

const MoratoriosPage = () => {
  const navigate = useNavigate();
  const [pagosPendientes, setPagosPendientes] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
  const [accionTipo, setAccionTipo] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  // Obtener usuario del localStorage
  const usuario = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [formData, setFormData] = useState({
    dias: '',
    porcentaje: 50,
    monto: '',
    usuarioId: usuario.id || '',
    motivo: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [pagosPendientesData, estadisticasData] = await Promise.all([
        moratorioService.getPagosPendientesMoratorio(),
        moratorioService.getEstadisticasMoratorios()
      ]);
      
      setPagosPendientes(pagosPendientesData);
      setEstadisticas(estadisticasData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      mostrarMensaje('error', 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const mostrarMensaje = (tipo, texto) => {
    setMensaje({ tipo, texto });
    setTimeout(() => setMensaje({ tipo: '', texto: '' }), 5000);
  };

  const abrirModal = (pago, accion) => {
    setPagoSeleccionado(pago);
    setAccionTipo(accion);
    
    if (accion === 'aplicar') {
      setFormData({
        dias: pago.diasAtraso || '',
        porcentaje: 50,
        monto: pago.moratorio.montoCalculado || '',
        usuarioId: usuario.id || '',
        motivo: ''
      });
    } else if (accion === 'modificar') {
      setFormData({
        ...formData,
        monto: pago.moratorio.montoRegistrado || '',
        motivo: ''
      });
    }
    
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setPagoSeleccionado(null);
    setAccionTipo('');
    setFormData({
      dias: '',
      porcentaje: 50,
      monto: '',
      usuarioId: usuario.id || '',
      motivo: ''
    });
  };

  const manejarAccion = async () => {
    if (!pagoSeleccionado) return;
    
    setProcesando(true);
    try {
      let response;
      
      if (accionTipo === 'aplicar') {
        const validacion = moratorioService.validarDatosAplicarMoratorio({
          pagoId: pagoSeleccionado._id,
          dias: parseInt(formData.dias),
          monto: parseFloat(formData.monto),
          usuarioId: formData.usuarioId
        });
        
        if (!validacion.esValido) {
          mostrarMensaje('error', validacion.errores.join(', '));
          return;
        }
        
        response = await moratorioService.aplicarMoratorio({
          pagoId: pagoSeleccionado._id,
          dias: parseInt(formData.dias),
          porcentaje: parseFloat(formData.porcentaje),
          monto: parseFloat(formData.monto),
          usuarioId: formData.usuarioId
        });
        
        mostrarMensaje('success', 'Moratorio aplicado correctamente');
        
      } else if (accionTipo === 'modificar') {
        const accionDireccion = parseFloat(formData.monto) > pagoSeleccionado.moratorio.montoRegistrado ? 'subir' : 'bajar';
        
        const validacion = moratorioService.validarDatosModificarMoratorio({
          moratorioId: pagoSeleccionado.moratorio._id,
          nuevoMonto: parseFloat(formData.monto),
          usuarioId: formData.usuarioId,
          accion: accionDireccion
        });
        
        if (!validacion.esValido) {
          mostrarMensaje('error', validacion.errores.join(', '));
          return;
        }
        
        response = await moratorioService.modificarMontoMoratorio({
          moratorioId: pagoSeleccionado.moratorio._id,
          nuevoMonto: parseFloat(formData.monto),
          usuarioId: formData.usuarioId,
          accion: accionDireccion
        });
        
        mostrarMensaje('success', 'Moratorio modificado correctamente');
        
      } else if (accionTipo === 'quitar') {
        response = await moratorioService.quitarMoratorio({
          moratorioId: pagoSeleccionado.moratorio._id,
          usuarioId: formData.usuarioId,
          motivo: formData.motivo
        });
        
        mostrarMensaje('success', 'Moratorio removido correctamente');
      }
      
      // Recargar datos después de la acción
      await cargarDatos();
      cerrarModal();
      
    } catch (error) {
      console.error(`Error al ${accionTipo} moratorio:`, error);
      mostrarMensaje('error', error.response?.data?.message || 'Error al procesar la acción');
    } finally {
      setProcesando(false);
    }
  };

  const calcularMontoAutomatico = () => {
    if (formData.dias && formData.porcentaje && pagoSeleccionado) {
      const monto = moratorioService.calcularMoratorio(
        pagoSeleccionado.prestamo.monto,
        parseFloat(formData.porcentaje),
        parseInt(formData.dias)
      );
      setFormData({...formData, monto: monto.toFixed(2)});
    }
  };

  const getChipColorPorAtraso = (diasAtraso) => {
    if (diasAtraso > 7) return 'error';
    if (diasAtraso > 3) return 'warning';
    return 'default';
  };

  const getTituloModal = () => {
    switch (accionTipo) {
      case 'aplicar': return 'Aplicar Moratorio';
      case 'modificar': return 'Modificar Moratorio';
      case 'quitar': return 'Quitar Moratorio';
      default: return '';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Stack alignItems="center" spacing={2}>
          <CircularProgress size={60} />
          <Typography variant="h6" color="textSecondary">
            Cargando moratorios...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
            Gestión de Moratorios
          </Typography>
          <Typography variant="subtitle1" color="textSecondary">
            Administra los moratorios de pagos vencidos
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/dashboard')}
          >
            Regresar
          </Button>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
            onClick={cargarDatos}
            disabled={loading}
          >
            Actualizar
          </Button>
        </Stack>
      </Box>

      {/* Mensaje de notificación */}
      {mensaje.texto && (
        <Alert 
          severity={mensaje.tipo} 
          sx={{ mb: 3 }}
          action={
            <IconButton
              size="small"
              onClick={() => setMensaje({ tipo: '', texto: '' })}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          {mensaje.texto}
        </Alert>
      )}

      {/* Estadísticas */}
      {estadisticas && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: 4, borderColor: 'error.main' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <WarningIcon color="error" sx={{ fontSize: 40, mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Moratorios Activos
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {estadisticas.resumen.totalMoratoriosActivos}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: 4, borderColor: 'warning.main' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <CalendarIcon color="warning" sx={{ fontSize: 40, mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Sin Moratorio
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {estadisticas.resumen.pagosVencidosSinMoratorio}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: 4, borderColor: 'success.main' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <MoneyIcon color="success" sx={{ fontSize: 40, mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Monto Total
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {moratorioService.formatearMoneda(estadisticas.resumen.montoTotalMoratorios)}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: 4, borderColor: 'info.main' }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <PersonIcon color="info" sx={{ fontSize: 40, mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      Este Mes
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {estadisticas.resumen.moratoriosEsteMes}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tabla de pagos pendientes */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Pagos Vencidos - Revisión de Moratorios ({pagosPendientes.length})
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {pagosPendientes.length === 0 ? (
            <Box textAlign="center" py={8}>
              <WarningIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="textSecondary">
                No hay pagos vencidos pendientes de revisión
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Cliente</strong></TableCell>
                    <TableCell><strong>Pago</strong></TableCell>
                    <TableCell><strong>Vencimiento</strong></TableCell>
                    <TableCell><strong>Días Atraso</strong></TableCell>
                    <TableCell><strong>Saldo</strong></TableCell>
                    <TableCell><strong>Moratorio</strong></TableCell>
                    <TableCell><strong>Acciones</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagosPendientes.map((pago) => (
                    <TableRow key={pago._id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {pago.cliente.nombre}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {pago.cliente.telefono}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            Pago #{pago.numeroPago}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {pago.prestamo.numeroContrato}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {moratorioService.formatearFecha(pago.fechaVencimiento)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${pago.diasAtraso} días`}
                          color={getChipColorPorAtraso(pago.diasAtraso)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {moratorioService.formatearMoneda(pago.saldoPendiente)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {pago.moratorio.existe ? (
                          <Box>
                            <Typography variant="body2" color="success.main" fontWeight="medium">
                              {moratorioService.formatearMoneda(pago.moratorio.montoRegistrado)}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {pago.moratorio.activo ? 'Activo' : 'Inactivo'}
                            </Typography>
                          </Box>
                        ) : (
                          <Box>
                            <Typography variant="body2" color="textSecondary">
                              Calculado: {moratorioService.formatearMoneda(pago.moratorio.montoCalculado)}
                            </Typography>
                            <Typography variant="caption" color="error.main">
                              Sin aplicar
                            </Typography>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          {!pago.moratorio.existe ? (
                            <Button
                              variant="contained"
                              color="error"
                              size="small"
                              startIcon={<AddIcon />}
                              onClick={() => abrirModal(pago, 'aplicar')}
                            >
                              Aplicar
                            </Button>
                          ) : (
                            <>
                              <Button
                                variant="contained"
                                color="warning"
                                size="small"
                                startIcon={<EditIcon />}
                                onClick={() => abrirModal(pago, 'modificar')}
                              >
                                Modificar
                              </Button>
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                startIcon={<DeleteIcon />}
                                onClick={() => abrirModal(pago, 'quitar')}
                              >
                                Quitar
                              </Button>
                            </>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Modal para acciones */}
      <Dialog open={modalAbierto} onClose={cerrarModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">{getTituloModal()}</Typography>
            <IconButton onClick={cerrarModal} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          {pagoSeleccionado && (
            <>
              <Card variant="outlined" sx={{ mb: 3, p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="subtitle2" gutterBottom>
                  <strong>Cliente:</strong> {pagoSeleccionado.cliente.nombre}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Pago #{pagoSeleccionado.numeroPago} - {moratorioService.formatearMoneda(pagoSeleccionado.saldoPendiente)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Días de atraso: {pagoSeleccionado.diasAtraso}
                </Typography>
              </Card>

              {accionTipo !== 'quitar' && (
                <Stack spacing={3}>
                  {accionTipo === 'aplicar' && (
                    <>
                      <TextField
                        fullWidth
                        label="Días de moratorio"
                        type="number"
                        value={formData.dias}
                        onChange={(e) => setFormData({...formData, dias: e.target.value})}
                        onBlur={calcularMontoAutomatico}
                        variant="outlined"
                      />
                      <TextField
                        fullWidth
                        label="Porcentaje (%)"
                        type="number"
                        value={formData.porcentaje}
                        onChange={(e) => setFormData({...formData, porcentaje: e.target.value})}
                        onBlur={calcularMontoAutomatico}
                        variant="outlined"
                      />
                    </>
                  )}
                  
                  <Box>
                    <TextField
                      fullWidth
                      label="Monto del moratorio"
                      type="number"
                      inputProps={{ step: "0.01" }}
                      value={formData.monto}
                      onChange={(e) => setFormData({...formData, monto: e.target.value})}
                      variant="outlined"
                    />
                    {accionTipo === 'aplicar' && (
                      <Button
                        size="small"
                        onClick={calcularMontoAutomatico}
                        sx={{ mt: 1 }}
                      >
                        Calcular automáticamente
                      </Button>
                    )}
                  </Box>
                </Stack>
              )}

              <TextField
                fullWidth
                label={`Observaciones ${accionTipo === 'quitar' ? '' : '(opcional)'}`}
                multiline
                rows={3}
                value={formData.motivo}
                onChange={(e) => setFormData({...formData, motivo: e.target.value})}
                placeholder={accionTipo === 'quitar' ? 'Razón para quitar el moratorio...' : 'Observaciones adicionales...'}
                variant="outlined"
                sx={{ mt: 3 }}
              />
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={cerrarModal} 
            disabled={procesando}
            variant="outlined"
          >
            Cancelar
          </Button>
          <Button
            onClick={manejarAccion}
            disabled={procesando}
            variant="contained"
            color={
              accionTipo === 'aplicar' ? 'error' :
              accionTipo === 'modificar' ? 'warning' :
              'success'
            }
            startIcon={procesando ? <CircularProgress size={20} color="inherit" /> : <CheckIcon />}
          >
            {procesando ? 'Procesando...' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MoratoriosPage;