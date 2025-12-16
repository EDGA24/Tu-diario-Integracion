import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Divider
} from '@mui/material';
import {
  Close,
  Download,
  CheckCircle,
  Schedule,
  Warning,
  Phone,
  LocationOn,
  Person,
  CreditCard,
  CalendarToday,
  AttachMoney
} from '@mui/icons-material';
import { tarjetaPagoService } from '../../api/tarjetaPagoService';

const VistaPreviaTarjeta = ({ prestamoId, onClose, onDescargar }) => {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (prestamoId) {
      cargarDatos();
    }
  }, [prestamoId]);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);

      // ✅ USAR DATOS REALES DEL BACKEND
      const datos = await tarjetaPagoService.obtenerDatosVistaPrevia(prestamoId);
      setDatos(datos);
    } catch (err) {
      setError(err.message || 'Error al cargar los datos de la tarjeta');
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const obtenerEstadoPago = (numeroPago) => {
    const pago = datos?.pagos.find(p => p.numeroPago === numeroPago);
    if (!pago) return { estado: 'extra', color: '#f5f5f5', texto: 'EXTRA' };
    
    if (pago.pagado) {
      return { estado: 'pagado', color: '#4caf50', texto: 'PAGADO' };
    } else if (pago.montoAbonado > 0) {
      return { estado: 'parcial', color: '#ff9800', texto: 'PARCIAL' };
    } else {
      return { estado: 'pendiente', color: '#f44336', texto: 'PENDIENTE' };
    }
  };

  const calcularEstadisticas = () => {
    if (!datos?.pagos) return { pagados: 0, parciales: 0, pendientes: 0, totalAbonado: 0 };
    
    const pagados = datos.pagos.filter(p => p.pagado).length;
    const parciales = datos.pagos.filter(p => p.montoAbonado > 0 && !p.pagado).length;
    const pendientes = 12 - pagados - parciales;
    const totalAbonado = datos.pagos.reduce((sum, p) => sum + (p.montoAbonado || 0), 0);
    
    return { pagados, parciales, pendientes, totalAbonado };
  };

  const renderizarRecuadro = (numero) => {
    const { estado, color, texto } = obtenerEstadoPago(numero);
    const pago = datos?.pagos.find(p => p.numeroPago === numero);
    const esExtra = numero > 12;

    return (
      <Paper
        key={numero}
        elevation={2}
        sx={{
          p: 1,
          height: 100,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: esExtra ? '#f5f5f5' : '#fff',
          border: `2px solid ${color}`,
          position: 'relative'
        }}
      >
        {/* Número y estado */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="caption" fontWeight="bold">
            #{numero}
          </Typography>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: color
            }}
          />
        </Box>

        {/* Contenido del recuadro */}
        {!esExtra && pago ? (
          <Box sx={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              {new Date(pago.fechaVencimiento).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit'
              })}
            </Typography>
            <Typography variant="caption" fontWeight="bold">
              {tarjetaPagoService.formatearMoneda(pago.monto)}
            </Typography>
          </Box>
        ) : esExtra ? (
          <Box sx={{ textAlign: 'center', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="caption" color="text.disabled">
              EXTRA
            </Typography>
          </Box>
        ) : null}

        {/* Estado */}
        <Box sx={{ textAlign: 'center' }}>
          <Chip
            label={esExtra ? 'EXTRA' : texto}
            size="small"
            sx={{
              backgroundColor: color,
              color: '#fff',
              fontSize: '0.6rem',
              height: 16
            }}
          />
        </Box>
      </Paper>
    );
  };

  if (cargando) {
    return (
      <Dialog open maxWidth="md" fullWidth>
        <DialogContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} />
            <Typography sx={{ mt: 2 }}>Cargando vista previa...</Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Error</DialogTitle>
        <DialogContent>
          <Alert severity="error">{error}</Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    );
  }

  const estadisticas = calcularEstadisticas();
  const progreso = Math.round((estadisticas.pagados / 12) * 100);

  return (
    <Dialog 
      open 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5">Vista Previa - Tarjeta de Pagos</Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {/* Encabezado de la tarjeta */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
            TARJETA DE CONTROL DE PAGOS
          </Typography>
          <Divider sx={{ mx: 'auto', width: '60%', borderBottomWidth: 3, borderColor: 'primary.main' }} />
        </Box>

        {/* Información del cliente y préstamo */}
        <Grid container spacing={4} sx={{ mb: 4 }}>
          {/* Cliente */}
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="primary">
                INFORMACIÓN DEL CLIENTE
              </Typography>
              <Box sx={{ space: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Person sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Cliente:</strong> {datos.prestamo.cliente.nombre}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Phone sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Teléfono:</strong> {datos.prestamo.cliente.telefono}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocationOn sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Dirección:</strong> {datos.prestamo.cliente.direccion}
                  </Typography>
                </Box>
                
                {datos.prestamo.cliente.trabajadorAsignado && (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Person sx={{ mr: 1, color: 'success.main', fontSize: 16 }} />
                      <Typography variant="body2">
                        <strong>Trabajador:</strong> {datos.prestamo.cliente.trabajadorAsignado.nombreCompleto}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Phone sx={{ mr: 1, color: 'success.main', fontSize: 16 }} />
                      <Typography variant="body2">
                        <strong>Tel. Trabajador:</strong> {datos.prestamo.cliente.trabajadorAsignado.telefono}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Préstamo */}
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="primary">
                INFORMACIÓN DEL PRÉSTAMO
              </Typography>
              <Box sx={{ space: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <CreditCard sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Contrato:</strong> <span style={{ fontFamily: 'monospace' }}>{datos.prestamo.numeroContrato}</span>
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Monto Prestado:</strong> {tarjetaPagoService.formatearMoneda(datos.prestamo.monto)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Monto Semanal:</strong> {tarjetaPagoService.formatearMoneda(datos.prestamo.montoSemanal)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <CalendarToday sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Fecha Inicio:</strong> {tarjetaPagoService.formatearFecha(datos.prestamo.fechaIngreso)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <CalendarToday sx={{ mr: 1, color: 'primary.main', fontSize: 16 }} />
                  <Typography variant="body2">
                    <strong>Fecha Término:</strong> {tarjetaPagoService.formatearFecha(datos.prestamo.fechaTermino)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" component="span">
                    <strong>Estado:</strong>
                  </Typography>
                  <Chip 
                    label={datos.prestamo.status.toUpperCase()} 
                    size="small" 
                    color="primary" 
                    sx={{ ml: 1 }}
                  />
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Grid de pagos */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" align="center" color="primary" gutterBottom>
            CONTROL DE PAGOS SEMANALES
          </Typography>
          
          {/* Grid de 15 recuadros usando flexbox */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(5, 1fr)', 
            gap: 1.5,
            mb: 2
          }}>
            {Array.from({ length: 15 }, (_, i) => (
              <Box key={i + 1}>
                {renderizarRecuadro(i + 1)}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Resumen y leyenda */}
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" color="primary" gutterBottom>
                RESUMEN DE PAGOS
              </Typography>
              <Box sx={{ space: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Pagos Completados:</Typography>
                  <Typography variant="body2" fontWeight="bold">{estadisticas.pagados}/12</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Pagos Parciales:</Typography>
                  <Typography variant="body2" fontWeight="bold">{estadisticas.parciales}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Total Abonado:</Typography>
                  <Typography variant="body2" fontWeight="bold">{tarjetaPagoService.formatearMoneda(estadisticas.totalAbonado)}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Progreso:</Typography>
                  <Typography variant="body2" fontWeight="bold">{progreso}%</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Fecha Generación:</Typography>
                  <Typography variant="body2" fontWeight="bold">{tarjetaPagoService.formatearFecha(new Date())}</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Leyenda */}
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" color="primary" gutterBottom>
                LEYENDA
              </Typography>
              <Box sx={{ space: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#4caf50', borderRadius: 1, mr: 1 }} />
                  <Typography variant="body2">PAGADO - Pago completado</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#ff9800', borderRadius: 1, mr: 1 }} />
                  <Typography variant="body2">PARCIAL - Pago con abono parcial</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#f44336', borderRadius: 1, mr: 1 }} />
                  <Typography variant="body2">PENDIENTE - Sin pagar</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#f5f5f5', borderRadius: 1, mr: 1, border: '1px solid #ccc' }} />
                  <Typography variant="body2">EXTRA - Recuadros adicionales</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          Cerrar
        </Button>
        <Button
          onClick={() => onDescargar(datos.prestamo._id, datos.prestamo.numeroContrato)}
          variant="contained"
          startIcon={<Download />}
        >
          Descargar PDF
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VistaPreviaTarjeta;