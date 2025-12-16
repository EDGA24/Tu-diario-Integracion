import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  InputAdornment,
  Divider
} from '@mui/material';
import {
  Download,
  Visibility,
  Search,
  FilterList,
  Assessment,
  CheckCircle,
  Schedule,
  Warning,
  CreditCard,
  Refresh
} from '@mui/icons-material';
import Sidebar from '../molecules/Sidebar';
import Navbar from '../molecules/Navbar';
import VistaPreviaTarjeta from '../molecules/VistaPreviaTarjeta';
import { tarjetaPagoService } from '../../api/tarjetaPagoService';

const TarjetasPagoPage = () => {
  const [prestamos, setPrestamos] = useState([]);
  const [prestamosFiltrados, setPrestamosFiltrados] = useState([]);
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: 'todos',
    fechaDesde: '',
    fechaHasta: ''
  });
  const [cargando, setCargando] = useState(true);
  const [descargando, setDescargando] = useState({});
  const [estadisticas, setEstadisticas] = useState({
    totalPrestamos: 0,
    prestamosActivos: 0,
    prestamosPagados: 0,
    prestamosMorosos: 0
  });
  const [vistaPrevia, setVistaPrevia] = useState({
    visible: false,
    prestamoId: null
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarPrestamos();
  }, []);

  useEffect(() => {
    aplicarFiltros();
  }, [filtros, prestamos]);

  const cargarPrestamos = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await tarjetaPagoService.obtenerPrestamosConProgreso();
      setPrestamos(data);
      
      // Calcular estadísticas
      const stats = {
        totalPrestamos: data.length,
        prestamosActivos: data.filter(p => p.status === 'activo').length,
        prestamosPagados: data.filter(p => p.status === 'pagado').length,
        prestamosMorosos: data.filter(p => p.status === 'moroso').length
      };
      setEstadisticas(stats);
      
    } catch (error) {
      console.error('Error al cargar préstamos:', error);
      setError(error.message || 'Error al cargar préstamos');
    } finally {
      setCargando(false);
    }
  };

  const aplicarFiltros = () => {
    let resultado = [...prestamos];

    if (filtros.busqueda) {
      const busqueda = filtros.busqueda.toLowerCase();
      resultado = resultado.filter(prestamo => 
        prestamo.cliente.nombre.toLowerCase().includes(busqueda) ||
        prestamo.numeroContrato.toLowerCase().includes(busqueda)
      );
    }

    if (filtros.estado !== 'todos') {
      resultado = resultado.filter(prestamo => prestamo.status === filtros.estado);
    }

    if (filtros.fechaDesde) {
      resultado = resultado.filter(prestamo => 
        new Date(prestamo.fechaIngreso) >= new Date(filtros.fechaDesde)
      );
    }

    if (filtros.fechaHasta) {
      resultado = resultado.filter(prestamo => 
        new Date(prestamo.fechaIngreso) <= new Date(filtros.fechaHasta)
      );
    }

    setPrestamosFiltrados(resultado);
  };

  const mostrarVistaPrevia = (prestamoId) => {
    setVistaPrevia({ visible: true, prestamoId });
  };

  const cerrarVistaPrevia = () => {
    setVistaPrevia({ visible: false, prestamoId: null });
  };

  const descargarTarjeta = async (prestamoId, numeroContrato) => {
    try {
      setDescargando(prev => ({ ...prev, [prestamoId]: true }));

      const resultado = await tarjetaPagoService.generarYDescargarTarjeta(prestamoId, numeroContrato);

      if (vistaPrevia.visible) {
        cerrarVistaPrevia();
      }

      setError(null);
      
    } catch (error) {
      console.error('Error al descargar tarjeta:', error);
      setError(error.message || 'Error al descargar la tarjeta');
    } finally {
      setDescargando(prev => ({ ...prev, [prestamoId]: false }));
    }
  };

  const obtenerColorChip = (estado) => {
    const colores = {
      activo: 'warning',
      pagado: 'success',
      moroso: 'error',
      renovado: 'secondary',
      cancelado: 'default'
    };
    return colores[estado] || 'default';
  };

  const obtenerIconoProgreso = (progreso) => {
    if (progreso === 100) return <CheckCircle color="success" />;
    if (progreso >= 50) return <Warning color="warning" />;
    return <Schedule color="error" />;
  };

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <Box sx={{ display: 'flex', flexGrow: 1 }}>
          <Sidebar />
          <Box sx={{ 
            flexGrow: 1, 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            backgroundColor: '#f5f5f5'
          }}>
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={60} />
              <Typography sx={{ mt: 2, color: 'text.secondary' }}>
                Cargando tarjetas de pago...
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <Box sx={{ display: 'flex', backgroundColor: '#f5f5f5', flexGrow: 1 }}>
        <Sidebar />
        
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            p: { xs: 2, sm: 3 }
          }}
        >
          <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2 } }}>
            
            {/* ✅ HEADER MEJORADO */}
            <Box sx={{ 
              mb: 4, 
              pt: 2,
              pb: 3,
              borderRadius: 2,
              backgroundColor: 'white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              px: 3
            }}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2
              }}>
                <Box>
                  <Typography 
                    variant="h4" 
                    component="h1" 
                    sx={{ 
                      fontWeight: 600,
                      color: '#1976d2',
                      mb: 1
                    }}
                  >
                    Tarjetas de Pago
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Genera y descarga las tarjetas de control de pagos de tus clientes
                  </Typography>
                </Box>
                
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={cargarPrestamos}
                  disabled={cargando}
                  sx={{ minWidth: 120 }}
                >
                  Actualizar
                </Button>
              </Box>
            </Box>

            {/* ✅ ERROR ALERT MEJORADO */}
            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  '& .MuiAlert-message': {
                    width: '100%'
                  }
                }} 
                onClose={() => setError(null)}
              >
                <Typography variant="body2">
                  {error}
                </Typography>
              </Alert>
            )}

            {/* ✅ ESTADÍSTICAS MEJORADAS */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  sx={{ 
                    height: '100%',
                    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                          {estadisticas.totalPrestamos}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Total Préstamos
                        </Typography>
                      </Box>
                      <Assessment sx={{ fontSize: 48, opacity: 0.8 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  sx={{ 
                    height: '100%',
                    background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(46, 125, 50, 0.3)'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                          {estadisticas.prestamosPagados}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Pagados
                        </Typography>
                      </Box>
                      <CheckCircle sx={{ fontSize: 48, opacity: 0.8 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  sx={{ 
                    height: '100%',
                    background: 'linear-gradient(135deg, #f57c00 0%, #e65100 100%)',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(245, 124, 0, 0.3)'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                          {estadisticas.prestamosActivos}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Activos
                        </Typography>
                      </Box>
                      <Warning sx={{ fontSize: 48, opacity: 0.8 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  sx={{ 
                    height: '100%',
                    background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(211, 47, 47, 0.3)'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                          {estadisticas.prestamosMorosos}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Morosos
                        </Typography>
                      </Box>
                      <Schedule sx={{ fontSize: 48, opacity: 0.8 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* ✅ FILTROS MEJORADOS */}
            <Paper 
              sx={{ 
                p: 3, 
                mb: 3,
                borderRadius: 2,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <FilterList sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Filtros de Búsqueda
                </Typography>
              </Box>
              
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Buscar cliente o contrato"
                    value={filtros.busqueda}
                    onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search color="action" />
                        </InputAdornment>
                      ),
                    }}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Estado</InputLabel>
                    <Select
                      value={filtros.estado}
                      label="Estado"
                      onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                    >
                      <MenuItem value="todos">Todos</MenuItem>
                      <MenuItem value="activo">Activos</MenuItem>
                      <MenuItem value="pagado">Pagados</MenuItem>
                      <MenuItem value="moroso">Morosos</MenuItem>
                      <MenuItem value="renovado">Renovados</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Fecha desde"
                    type="date"
                    value={filtros.fechaDesde}
                    onChange={(e) => setFiltros({ ...filtros, fechaDesde: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Fecha hasta"
                    type="date"
                    value={filtros.fechaHasta}
                    onChange={(e) => setFiltros({ ...filtros, fechaHasta: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* ✅ TABLA MEJORADA */}
            <Paper sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Cliente</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Contrato</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Monto</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Progreso</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Estado</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Fecha</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, color: 'text.primary' }}>Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                 <TableBody>
  {prestamosFiltrados.map((prestamo) => {
    // ✅ CALCULAR INFORMACIÓN SEGÚN TIPO DE PRÉSTAMO
    const esDiario = prestamo.tipoPrestamo === 'diario';
    const esSemanal = prestamo.tipoPrestamo === 'semanal';
    
    // Calcular monto por período y unidad de tiempo
    let montoPorPeriodo, unidadTiempo;
    
    if (esDiario) {
      montoPorPeriodo = prestamo.montoDiario || 0;
      unidadTiempo = 'día';
    } else {
      montoPorPeriodo = prestamo.montoSemanal || 0;
      unidadTiempo = 'sem';
    }

    return (
      <TableRow 
        key={prestamo._id} 
        hover 
        sx={{ 
          '&:hover': { backgroundColor: '#f8f9fa' },
          borderBottom: '1px solid #e0e0e0'
        }}
      >
        <TableCell>
          <Box>
            <Typography variant="body2" fontWeight="medium" sx={{ mb: 0.5 }}>
              {prestamo.cliente.nombre}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {prestamo.cliente.telefono}
            </Typography>
          </Box>
        </TableCell>
        
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CreditCard sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
            <Typography 
              variant="body2" 
              sx={{ 
                fontFamily: 'monospace',
                backgroundColor: '#f5f5f5',
                px: 1,
                py: 0.5,
                borderRadius: 1,
                fontSize: '0.8rem'
              }}
            >
              {prestamo.numeroContrato}
            </Typography>
          </Box>
        </TableCell>
        
        <TableCell>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {tarjetaPagoService.formatearMoneda(prestamo.monto)}
            </Typography>
            {/* ✅ MOSTRAR MONTO CORRECTO SEGÚN TIPO */}
            <Typography variant="caption" color="text.secondary">
              {tarjetaPagoService.formatearMoneda(montoPorPeriodo)}/{unidadTiempo}
            </Typography>
          </Box>
        </TableCell>
        
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {obtenerIconoProgreso(prestamo.progreso)}
            <Box sx={{ ml: 1 }}>
              <Typography variant="body2" fontWeight="medium">
                {prestamo.progreso.toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {prestamo.pagosPagados}/{prestamo.totalPagos}
              </Typography>
            </Box>
          </Box>
        </TableCell>
        
        <TableCell>
          <Chip
            label={prestamo.status.charAt(0).toUpperCase() + prestamo.status.slice(1)}
            color={obtenerColorChip(prestamo.status)}
            size="small"
            sx={{ fontWeight: 500 }}
          />
        </TableCell>
        
        <TableCell>
          <Typography variant="body2">
            {tarjetaPagoService.formatearFecha(prestamo.fechaIngreso)}
          </Typography>
        </TableCell>
        
        <TableCell align="center">
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
            <IconButton
              size="small"
              onClick={() => mostrarVistaPrevia(prestamo._id)}
              color="primary"
              sx={{ 
                '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.1)' }
              }}
            >
              <Visibility />
            </IconButton>
            
            <IconButton
              size="small"
              onClick={() => descargarTarjeta(prestamo._id, prestamo.numeroContrato)}
              disabled={descargando[prestamo._id]}
              color="success"
              sx={{ 
                '&:hover': { backgroundColor: 'rgba(46, 125, 50, 0.1)' }
              }}
            >
              {descargando[prestamo._id] ? (
                <CircularProgress size={20} />
              ) : (
                <Download />
              )}
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>
    );
  })}
</TableBody>
                </Table>
              </TableContainer>

              {/* ✅ ESTADO VACÍO MEJORADO */}
              {prestamosFiltrados.length === 0 && (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                  <Assessment sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                    No hay préstamos
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filtros.busqueda || filtros.estado !== 'todos' ? 
                      'No se encontraron préstamos con los filtros aplicados.' :
                      'No hay préstamos registrados en el sistema.'}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Container>

          {/* Vista Previa Modal */}
          {vistaPrevia.visible && (
            <VistaPreviaTarjeta
              prestamoId={vistaPrevia.prestamoId}
              onClose={cerrarVistaPrevia}
              onDescargar={descargarTarjeta}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default TarjetasPagoPage;