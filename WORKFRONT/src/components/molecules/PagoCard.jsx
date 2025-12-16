import React, { useState } from 'react';
import {Card,  CardContent,  Typography,  Box,  Button,  Chip,  Dialog,  DialogTitle,  DialogContent,  DialogActions, Grid,  Alert,
 Divider,  TextField,MenuItem,  LinearProgress,  Collapse,  IconButton,  List,  ListItem,  ListItemText,  Paper, Menu
} from '@mui/material';
import {
  Payment as PaymentIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  Warning as WarningIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  History as HistoryIcon,
  TrendingUp as TrendingUpIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { pagoService } from '../../api/pagoService';
import { cajaService } from "../../api/cajaService"

const PagoCard = ({ pago, onPagoRegistrado, trabajadores = [], currentUser }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [historialOpen, setHistorialOpen] = useState(false);
  const [moratorioDialogOpen, setMoratorioDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  const [historial, setHistorial] = useState([]);
  const [formData, setFormData] = useState({
    trabajadorId: '',
    montoAbonado: '',
    observaciones: ''
  });

  const [moratorioData, setMoratorioData] = useState({
    accion: '', // 'quitar', 'aplicar', 'modificar'
    motivo: '',
    nuevoMonto: '',
    dias: '',
    porcentaje: 50
  });

  // 🔧 USAR FUNCIONES CORREGIDAS QUE INTEGRAN CON TU SISTEMA
  const detallesPago = pagoService.obtenerDetallesPago(pago);
  const estadoPago = pagoService.getEstadoPago(pago);
  const progreso = pagoService.calcularProgreso(pago);
  const puedeAbonar = pagoService.puedeAbonar(pago);
  const montoMaximoPermitido = pagoService.obtenerMontoMaximo(pago);
  const puedeGestionarMoratorio = pagoService.puedeGestionarMoratorio(pago);
  const puedeAplicarMoratorio = pagoService.puedeAplicarMoratorio(pago);

  // Extraer valores del detalle
  const {
    montoOriginal,
    montoAbonado,
    saldoCapital,
    moratorio,
    saldoTotal,
    estaVencido,
    moratorioPerdonado
  } = detallesPago;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleOpenDialog = () => {
    setFormData({
      trabajadorId: '',
      montoAbonado: montoMaximoPermitido.toString(),
      observaciones: ''
    });
    setError('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setError('');
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    if (field === 'montoAbonado') {
      const monto = parseFloat(value);
      const errores = pagoService.validarMontoAbono(monto, pago);
      
      if (errores.length > 0) {
        setError(errores[0]);
      } else {
        setError('');
      }
    }
  };

  const handleRegistrarAbono = async () => {
    if (!formData.trabajadorId) {
      setError('Selecciona un trabajador');
      return;
    }
     // 🔧 NUEVA VALIDACIÓN: Verificar que el trabajador pueda cobrar
  try {
    const puedeCobraVlidacion = await cajaService.puedeCobrar(formData.trabajadorId);
    if (!puedeCobraVlidacion) {
      setError('El trabajador no tiene asignación de caja activa para cobrar');
      return;
    }
  } catch (error) {
    setError('Error validando trabajador: ' + error.message);
    return;
  }

    const montoAbonado = parseFloat(formData.montoAbonado);
    const errores = pagoService.validarMontoAbono(montoAbonado, pago);
    
    if (errores.length > 0) {
      setError(errores[0]);
      return;
    }

    setLoading(true);
    try {
      await pagoService.registrarAbono(
        pago._id,
        formData.trabajadorId,
        montoAbonado,
        formData.observaciones
      );

      handleCloseDialog();
      
      if (onPagoRegistrado) {
        onPagoRegistrado(pago._id);
      }
    } catch (error) {
      console.error('Error al registrar abono:', error);
      setError(error.message || 'Error al registrar el abono');
    } finally {
      setLoading(false);
    }
  };

  // 🔧 FUNCIONES PARA GESTIÓN DE MORATORIO - USANDO TU SISTEMA EXISTENTE
  const handleOpenMoratorioDialog = (accion) => {
    setMoratorioData({
      accion,
      motivo: '',
      nuevoMonto: moratorio.montoMoratorio?.toString() || '',
      dias: moratorio.diasAtraso?.toString() || '',
      porcentaje: 50
    });
    setMoratorioDialogOpen(true);
    setMenuAnchorEl(null);
  };

  const handleCloseMoratorioDialog = () => {
    setMoratorioDialogOpen(false);
    setMoratorioData({ accion: '', motivo: '', nuevoMonto: '', dias: '', porcentaje: 50 });
  };

  const handleGestionarMoratorio = async () => {
    if (!currentUser?._id) {
      setError('Usuario no identificado');
      return;
    }

    setLoading(true);
    try {
      if (moratorioData.accion === 'quitar') {
        // Usar tu función existente quitarMoratorio
        await pagoService.quitarMoratorio(
          moratorio._id, 
          currentUser._id, 
          moratorioData.motivo
        );
      } else if (moratorioData.accion === 'aplicar') {
        // Usar tu función existente aplicarMoratorio
        await pagoService.aplicarMoratorio(
          pago._id,
          parseInt(moratorioData.dias),
          moratorioData.porcentaje,
          null, // Dejar que calcule automáticamente
          currentUser._id
        );
      } else if (moratorioData.accion === 'modificar') {
        // Usar tu función existente modificarMontoMoratorio
        await pagoService.modificarMontoMoratorio(
          moratorio._id,
          parseFloat(moratorioData.nuevoMonto),
          currentUser._id,
          'modificar'
        );
      }

      handleCloseMoratorioDialog();
      
      if (onPagoRegistrado) {
        onPagoRegistrado(pago._id);
      }
    } catch (error) {
      console.error('Error al gestionar moratorio:', error);
      setError(error.message || 'Error al gestionar el moratorio');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHistorial = async () => {
    if (!historialOpen && pago.historialAbonos?.length > 0) {
      try {
        const data = await pagoService.getHistorialAbonos(pago._id);
        setHistorial(data.historial || []);
      } catch (error) {
        console.error('Error al cargar historial:', error);
      }
    }
    setHistorialOpen(!historialOpen);
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <Card 
        sx={{ 
          mb: 2, 
          border: estaVencido && moratorio.activo && !moratorioPerdonado ? '2px solid #f44336' : 
                  (pago.pagado ? '2px solid #4caf50' : '1px solid #e0e0e0'),
          boxShadow: estaVencido && moratorio.activo && !moratorioPerdonado ? '0 4px 12px rgba(244, 67, 54, 0.15)' : 
                     pago.pagado ? '0 4px 12px rgba(76, 175, 80, 0.15)' : 1
        }}
      >
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Información del Cliente */}
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PersonIcon color="primary" sx={{ mr: 1, fontSize: '1.2rem' }} />
                <Typography variant="subtitle1" fontWeight={600}>
                  {pago.prestamo?.cliente?.nombre}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PhoneIcon color="action" sx={{ mr: 1, fontSize: '1rem' }} />
                <Typography variant="body2" color="text.secondary">
                  {pago.prestamo?.cliente?.telefono}
                </Typography>
              </Box>

              <Typography variant="caption" color="text.secondary">
                Pago #{pago.numeroPago} de {pago.prestamo?.plazo || 12}
              </Typography>
            </Grid>

            {/* Información del Pago */}
            <Grid item xs={12} md={4}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Monto Original
                    </Typography>
                    <Typography variant="h6" color="primary" fontWeight={600}>
                      {pagoService.formatearMoneda(montoOriginal)}
                    </Typography>
                  </Box>
                </Grid>

                {montoAbonado > 0 && (
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#e8f5e8', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Abonado
                      </Typography>
                      <Typography variant="h6" color="success.main" fontWeight={600}>
                        {pagoService.formatearMoneda(montoAbonado)}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {saldoCapital > 0 && (
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#fff3e0', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Saldo
                      </Typography>
                      <Typography variant="h6" color="warning.main" fontWeight={600}>
                        {pagoService.formatearMoneda(saldoCapital)}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {/* 🔧 MORATORIO - Usando información de tu sistema */}
                {moratorio.montoMoratorio > 0 && moratorio.activo && !moratorio.perdonado && (
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#ffebee', borderRadius: 1 }}>
                      <Typography variant="body2" color="error">
                        Moratorio
                      </Typography>
                      <Typography variant="h6" color="error" fontWeight={600}>
                        {pagoService.formatearMoneda(moratorio.montoMoratorio)}
                      </Typography>
                      <Typography variant="caption" color="error">
                        {moratorio.diasAtraso} días
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {/* 🔧 MORATORIO PERDONADO - Usando tu sistema */}
                {moratorio.perdonado && (
                  <Grid item xs={6}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#e8f5e8', borderRadius: 1 }}>
                      <Typography variant="body2" color="success.main">
                        Moratorio
                      </Typography>
                      <Typography variant="h6" color="success.main" fontWeight={600}>
                        ✓ Quitado
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {moratorio.diasAtraso} días
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* Barra de progreso para pagos parciales */}
              {montoAbonado > 0 && !pago.pagado && (
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Progreso del pago
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {progreso}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={progreso} 
                    sx={{ height: 8, borderRadius: 4 }}
                    color="warning"
                  />
                </Box>
              )}

              {/* Total a pagar */}
              {saldoTotal > 0 && (
                <Box sx={{ mt: 2, p: 1, bgcolor: '#e3f2fd', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total a Pagar
                  </Typography>
                  <Typography variant="h6" color="primary" fontWeight={600}>
                    {pagoService.formatearMoneda(saldoTotal)}
                  </Typography>
                </Box>
              )}
            </Grid>

            {/* Fecha y Estado */}
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CalendarIcon color="action" sx={{ mr: 1, fontSize: '1rem' }} />
                <Typography variant="body2">
                  {formatDate(pago.fechaVencimiento)}
                </Typography>
              </Box>

              <Chip 
                label={estadoPago.label}
                color={estadoPago.color}
                size="small"
                sx={{ mb: 1 }}
              />

              {estaVencido && moratorio.activo && !moratorio.perdonado && (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <WarningIcon color="error" sx={{ mr: 0.5, fontSize: '1rem' }} />
                  <Typography variant="caption" color="error">
                    {moratorio.diasAtraso} días de atraso
                  </Typography>
                </Box>
              )}

              {/* Historial de abonos */}
              {pago.historialAbonos?.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Button
                    size="small"
                    startIcon={<HistoryIcon />}
                    endIcon={historialOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    onClick={handleToggleHistorial}
                    sx={{ fontSize: '0.75rem' }}
                  >
                    Historial ({pago.historialAbonos.length})
                  </Button>
                </Box>
              )}
            </Grid>

            {/* Acciones */}
            <Grid item xs={12} md={2}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {puedeAbonar && (
                  <Button
                    variant="contained"
                    startIcon={<PaymentIcon />}
                    onClick={handleOpenDialog}
                    fullWidth
                    sx={{
                      background: montoAbonado > 0 ? 
                        'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)' :
                        'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                    }}
                  >
                    {montoAbonado > 0 ? 'Abonar Más' : 'Registrar'}
                  </Button>
                )}

                {/* 🔧 GESTIÓN DE MORATORIO - Usando tu sistema existente */}
                {(puedeGestionarMoratorio || puedeAplicarMoratorio) && !pago.pagado && (
                  <>
                    <IconButton
                      size="small"
                      onClick={(e) => setMenuAnchorEl(e.currentTarget)}
                      sx={{ alignSelf: 'center' }}
                    >
                      <MoreVertIcon />
                    </IconButton>
                    
                    <Menu
                      anchorEl={menuAnchorEl}
                      open={Boolean(menuAnchorEl)}
                      onClose={() => setMenuAnchorEl(null)}
                    >
                      {puedeAplicarMoratorio && (
                        <MenuItem onClick={() => handleOpenMoratorioDialog('aplicar')}>
                          <AddIcon sx={{ mr: 1 }} />
                          Aplicar Moratorio
                        </MenuItem>
                      )}
                      {puedeGestionarMoratorio && !moratorio.perdonado && (
                        <>
                          <MenuItem onClick={() => handleOpenMoratorioDialog('quitar')}>
                            <CancelIcon sx={{ mr: 1 }} />
                            Quitar Moratorio
                          </MenuItem>
                          <MenuItem onClick={() => handleOpenMoratorioDialog('modificar')}>
                            <EditIcon sx={{ mr: 1 }} />
                            Modificar Monto
                          </MenuItem>
                        </>
                      )}
                    </Menu>
                  </>
                )}

                {pago.pagado && (
                  <Box textAlign="center">
                    <Typography variant="body2" color="success.main" fontWeight={500}>
                      ✓ Completado
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(pago.fechaPago)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Historial expandible */}
          <Collapse in={historialOpen}>
            <Box sx={{ mt: 2 }}>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Historial de Abonos
              </Typography>
              <List dense>
                {(historial.length > 0 ? historial : pago.historialAbonos).map((abono, index) => (
                  <ListItem 
                    key={index} 
                    sx={{ 
                      bgcolor: '#f9f9f9', 
                      mb: 1, 
                      borderRadius: 1,
                      border: '1px solid #e0e0e0'
                    }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" fontWeight={600}>
                            {pagoService.formatearMoneda(abono.monto)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatearFecha(abono.fecha)}
                          </Typography>
                        </Box>
                      }
                      secondary={abono.observaciones}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          </Collapse>
        </CardContent>
      </Card>

      {/* Dialog para registrar abono */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <PaymentIcon sx={{ mr: 1, color: 'primary.main' }} />
            {montoAbonado > 0 ? 'Registrar Abono Adicional' : 'Registrar Pago'}
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {pago.prestamo?.cliente?.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pago #{pago.numeroPago} • Vence: {formatDate(pago.fechaVencimiento)}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Resumen del pago */}
          <Paper sx={{ p: 2, mb: 3, bgcolor: '#f5f5f5' }}>
            <Typography variant="subtitle2" gutterBottom>
              Resumen del Pago
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Monto Original:</Typography>
                <Typography variant="body1" fontWeight={600}>
                  {pagoService.formatearMoneda(montoOriginal)}
                </Typography>
              </Grid>
              {montoAbonado > 0 && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Ya Abonado:</Typography>
                  <Typography variant="body1" fontWeight={600} color="success.main">
                    {pagoService.formatearMoneda(montoAbonado)}
                  </Typography>
                </Grid>
              )}
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Saldo Capital:</Typography>
                <Typography variant="body1" fontWeight={600} color="warning.main">
                  {pagoService.formatearMoneda(saldoCapital)}
                </Typography>
              </Grid>
              {moratorio.montoMoratorio > 0 && moratorio.activo && !moratorio.perdonado && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Moratorio:</Typography>
                  <Typography variant="body1" fontWeight={600} color="error">
                    {pagoService.formatearMoneda(moratorio.montoMoratorio)}
                  </Typography>
                </Grid>
              )}
              {moratorio.perdonado && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Moratorio:</Typography>
                  <Typography variant="body1" fontWeight={600} color="success.main">
                    ✓ Quitado
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body1" fontWeight={600}>Total a Pagar:</Typography>
                  <Typography variant="h6" color="primary" fontWeight={600}>
                    {pagoService.formatearMoneda(montoMaximoPermitido)}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {moratorio.montoMoratorio > 0 && moratorio.activo && !moratorio.perdonado && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Este pago tiene {moratorio.diasAtraso} días de atraso. 
              Se aplicará un moratorio de {pagoService.formatearMoneda(moratorio.montoMoratorio)}.
            </Alert>
          )}

          {moratorio.perdonado && (
            <Alert severity="info" sx={{ mb: 2 }}>
              El moratorio para este pago ha sido quitado por administración.
            </Alert>
          )}

          <TextField
            fullWidth
            label="Monto del Abono"
            type="number"
            value={formData.montoAbonado}
            onChange={(e) => handleInputChange('montoAbonado', e.target.value)}
            inputProps={{ 
              min: 0.01, 
              max: montoMaximoPermitido,
              step: 0.01 
            }}
            helperText={`Máximo: ${pagoService.formatearMoneda(montoMaximoPermitido)}`}
            sx={{ mb: 2 }}
            error={error.includes('monto')}
          />

          <TextField
            fullWidth
            select
            label="Trabajador que cobra"
            value={formData.trabajadorId}
            onChange={(e) => handleInputChange('trabajadorId', e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">Seleccionar trabajador</MenuItem>
            {trabajadores.map((trabajador) => (
              <MenuItem key={trabajador._id} value={trabajador._id}>
                {trabajador.nombreCompleto}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Observaciones (opcional)"
            multiline
            rows={3}
            value={formData.observaciones}
            onChange={(e) => handleInputChange('observaciones', e.target.value)}
            placeholder="Ej: Pago parcial, cliente satisfecho..."
          />
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDialog}>
            Cancelar
          </Button>
          <Button
            onClick={handleRegistrarAbono}
            variant="contained"
            loading={loading}
            disabled={loading || !!error || !formData.trabajadorId}
            sx={{
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
            }}
          >
            {loading ? 'Procesando...' : 'Registrar Abono'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 🔧 Dialog para gestión de moratorio - USANDO TU SISTEMA EXISTENTE */}
      <Dialog open={moratorioDialogOpen} onClose={handleCloseMoratorioDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {moratorioData.accion === 'quitar' ? (
              <CancelIcon sx={{ mr: 1, color: 'error.main' }} />
            ) : moratorioData.accion === 'aplicar' ? (
              <AddIcon sx={{ mr: 1, color: 'primary.main' }} />
            ) : (
              <EditIcon sx={{ mr: 1, color: 'warning.main' }} />
            )}
            {moratorioData.accion === 'quitar' ? 'Quitar Moratorio' : 
             moratorioData.accion === 'aplicar' ? 'Aplicar Moratorio' : 'Modificar Moratorio'}
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Cliente: <strong>{pago.prestamo?.cliente?.nombre}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Pago #{pago.numeroPago} • {moratorio.montoMoratorio > 0 && 
            `Moratorio actual: ${pagoService.formatearMoneda(moratorio.montoMoratorio)}`}
          </Typography>

          {moratorioData.accion === 'quitar' && (
            <TextField
              fullWidth
              label="Motivo para quitar moratorio"
              multiline
              rows={3}
              value={moratorioData.motivo}
              onChange={(e) => setMoratorioData(prev => ({ ...prev, motivo: e.target.value }))}
              sx={{ mt: 2 }}
              placeholder="Ej: Cliente con buen historial, situación especial..."
            />
          )}

          {moratorioData.accion === 'aplicar' && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Días de atraso"
                    type="number"
                    value={moratorioData.dias}
                    onChange={(e) => setMoratorioData(prev => ({ ...prev, dias: e.target.value }))}
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Porcentaje"
                    type="number"
                    value={moratorioData.porcentaje}
                    onChange={(e) => setMoratorioData(prev => ({ ...prev, porcentaje: e.target.value }))}
                    inputProps={{ min: 0, step: 0.1 }}
                    helperText="0.5% por día es estándar"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {moratorioData.accion === 'modificar' && (
            <TextField
              fullWidth
              label="Nuevo monto del moratorio"
              type="number"
              value={moratorioData.nuevoMonto}
              onChange={(e) => setMoratorioData(prev => ({ ...prev, nuevoMonto: e.target.value }))}
              sx={{ mt: 2 }}
              inputProps={{ min: 0, step: 0.01 }}
            />
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseMoratorioDialog}>
            Cancelar
          </Button>
          <Button
            onClick={handleGestionarMoratorio}
            variant="contained"
            color={moratorioData.accion === 'quitar' ? 'error' : 'primary'}
            disabled={loading || 
              (moratorioData.accion === 'quitar' && !moratorioData.motivo) ||
              (moratorioData.accion === 'aplicar' && (!moratorioData.dias || !moratorioData.porcentaje)) ||
              (moratorioData.accion === 'modificar' && !moratorioData.nuevoMonto)
            }
          >
            {loading ? 'Procesando...' : 
             moratorioData.accion === 'quitar' ? 'Quitar' : 
             moratorioData.accion === 'aplicar' ? 'Aplicar' : 'Modificar'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PagoCard;