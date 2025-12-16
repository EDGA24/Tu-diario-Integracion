import React, { useState, useEffect } from 'react';
import {
  Typography,Box,TextField,Card,  CardContent,Grid,
  Paper, Chip, List,ListItem,ListItemText,ListItemAvatar,  Avatar,LinearProgress,Accordion,AccordionSummary,
  AccordionDetails, Alert,  CircularProgress,Table,TableBody,
  TableCell,TableContainer,TableHead, TableRow,  Divider
} from '@mui/material';
import {
  Search as SearchIcon,  Person as PersonIcon,
  AccountBalance as BankIcon,  Payment as PaymentIcon, History as HistoryIcon, Warning as WarningIcon,
  CheckCircle as CheckIcon, ExpandMore as ExpandMoreIcon,
  Phone as PhoneIcon,Email as EmailIcon,
  LocationOn as LocationIcon,
  Work as WorkIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import DashboardLayout from '../organisms/DashboardLayout';
import { clienteService } from '../../api/clienteService';

const HistorialClientesPage = () => {
  const [busqueda, setBusqueda] = useState('');
  const [todosLosClientes, setTodosLosClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [historialCompleto, setHistorialCompleto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarTodosLosClientes();
  }, []);

  const cargarTodosLosClientes = async () => {
    setLoading(true);
    setError('');
    
    try {
      const clientes = await clienteService.getClientes();
      
      const clientesConInfo = await Promise.all(
        clientes.map(async (cliente) => {
          try {
            const resumen = await clienteService.getResumenCliente(cliente._id);
            return {
              ...cliente,
              totalPrestamos: resumen.resumen.totalPrestamos,
              prestamosActivos: resumen.resumen.prestamosActivos,
              pagosPendientes: resumen.resumen.pagosPendientes
            };
          } catch (error) {
            return {
              ...cliente,
              totalPrestamos: 0,
              prestamosActivos: 0,
              pagosPendientes: 0
            };
          }
        })
      );
      
      setTodosLosClientes(clientesConInfo);
      setClientesFiltrados(clientesConInfo);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setError('Error al cargar la lista de clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleBusqueda = (termino) => {
    setBusqueda(termino);

    if (!termino || termino.trim().length === 0) {
      setClientesFiltrados(todosLosClientes);
      return;
    }

    const terminoLower = termino.toLowerCase().trim();
    const clientesFiltrados = todosLosClientes.filter(cliente => 
      cliente.nombre.toLowerCase().includes(terminoLower) ||
      cliente.telefono.includes(terminoLower) ||
      (cliente.email && cliente.email.toLowerCase().includes(terminoLower)) ||
      cliente._id.includes(terminoLower)
    );

    setClientesFiltrados(clientesFiltrados);
  };

  const handleSeleccionarCliente = async (cliente) => {
    setClienteSeleccionado(cliente);
    setLoadingHistorial(true);
    setError('');

    try {
      const historial = await clienteService.getHistorialCliente(cliente._id);
      setHistorialCompleto(historial);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      setError('Error al cargar el historial del cliente');
      setHistorialCompleto(null);
    } finally {
      setLoadingHistorial(false);
    }
  };

  const formatearMoneda = (monto) => clienteService.formatearMoneda(monto);
  const formatearFecha = (fecha) => clienteService.formatearFecha(fecha);

  const getEstadoChip = (estado) => {
    const configs = {
      activo: { color: 'primary', label: 'Activo' },
      pagado: { color: 'success', label: 'Pagado' },
      moroso: { color: 'error', label: 'Moroso' },
      renovado: { color: 'warning', label: 'Renovado' },
      cancelado: { color: 'default', label: 'Cancelado' },
      completo: { color: 'success', label: 'Completo' },
      parcial: { color: 'warning', label: 'Parcial' },
      pendiente: { color: 'error', label: 'Pendiente' }
    };
    
    const config = configs[estado] || { color: 'default', label: estado };
    return <Chip size="small" color={config.color} label={config.label} />;
  };

  const getIniciales = (nombre) => {
    return nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <DashboardLayout>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72', mb: 4 }}>
           Historial de Clientes
        </Typography>

        {/* Buscador */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SearchIcon color="primary" />
              <TextField
                fullWidth
                placeholder="Buscar por nombre, teléfono, email o ID del cliente..."
                value={busqueda}
                onChange={(e) => handleBusqueda(e.target.value)}
                variant="outlined"
                size="medium"
              />
            </Box>
            
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Panel de Lista de Clientes - Más ancho */}
          <Grid item xs={12} md={5}>
            <Card sx={{ height: 'calc(100vh - 280px)' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon color="primary" />
                    Clientes
                  </Typography>
                  <Chip 
                    label={`${clientesFiltrados.length} encontrados`} 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
                
                {busqueda && (
                  <Alert severity="info" sx={{ mb: 2, fontSize: '0.875rem' }}>
                    {clientesFiltrados.length} de {todosLosClientes.length} clientes
                  </Alert>
                )}

                {loading ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                      Cargando clientes...
                    </Typography>
                  </Box>
                ) : clientesFiltrados.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <PersonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      {busqueda ? 'No se encontraron clientes' : 'No hay clientes registrados'}
                    </Typography>
                  </Box>
                ) : (
                  <List sx={{ 
                    maxHeight: 'calc(100vh - 400px)', 
                    overflow: 'auto',
                    '& .MuiListItem-root': { 
                      mb: 1, 
                      border: '1px solid #e0e0e0', 
                      borderRadius: 2,
                      '&:hover': { bgcolor: '#f5f5f5' }
                    }
                  }}>
                    {clientesFiltrados.map((cliente) => (
                      <ListItem
                        key={cliente._id}
                        button
                        onClick={() => handleSeleccionarCliente(cliente)}
                        selected={clienteSeleccionado?._id === cliente._id}
                        sx={{
                          border: clienteSeleccionado?._id === cliente._id ? '2px solid #1976d2' : '1px solid #e0e0e0',
                          bgcolor: clienteSeleccionado?._id === cliente._id ? 'rgba(25, 118, 210, 0.04)' : 'white'
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar 
                            sx={{ 
                              bgcolor: cliente.status === 'activo' ? '#4caf50' : '#9e9e9e',
                              width: 40,
                              height: 40,
                              fontSize: '0.875rem'
                            }}
                          >
                            {getIniciales(cliente.nombre)}
                          </Avatar>
                        </ListItemAvatar>
                        
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="subtitle1" fontWeight={600} noWrap>
                                {cliente.nombre}
                              </Typography>
                              <Chip 
                                size="small" 
                                label={cliente.status || 'activo'} 
                                color={cliente.status === 'activo' ? 'success' : 'default'}
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <PhoneIcon fontSize="small" />
                                {cliente.telefono}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                <Chip 
                                  size="small" 
                                  label={`${cliente.totalPrestamos || 0} préstamos`} 
                                  variant="outlined"
                                  sx={{ fontSize: '0.7rem', height: 20 }}
                                />
                                {cliente.prestamosActivos > 0 && (
                                  <Chip 
                                    size="small" 
                                    label={`${cliente.prestamosActivos} activos`} 
                                    color="primary" 
                                    variant="outlined"
                                    sx={{ fontSize: '0.7rem', height: 20 }}
                                  />
                                )}
                                {cliente.pagosPendientes > 0 && (
                                  <Chip 
                                    size="small" 
                                    label={`${cliente.pagosPendientes} pendientes`} 
                                    color="warning" 
                                    variant="outlined"
                                    sx={{ fontSize: '0.7rem', height: 20 }}
                                  />
                                )}
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Panel de Información del Cliente - Más ancho */}
          <Grid item xs={12} md={7}>
            {!clienteSeleccionado ? (
              <Card sx={{ height: 'calc(100vh - 280px)' }}>
                <CardContent sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  height: '100%',
                  textAlign: 'center'
                }}>
                  <BusinessIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 3 }} />
                  <Typography variant="h5" color="text.secondary" gutterBottom>
                    Selecciona un cliente
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Elige un cliente de la lista para ver su historial completo
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    💡 Usa el buscador para encontrar clientes específicos
                  </Typography>
                </CardContent>
              </Card>
            ) : loadingHistorial ? (
              <Card sx={{ height: 'calc(100vh - 280px)' }}>
                <CardContent sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  height: '100%',
                  textAlign: 'center'
                }}>
                  <CircularProgress size={60} sx={{ mb: 3 }} />
                  <Typography variant="h6" color="text.secondary">
                    Cargando historial de
                  </Typography>
                  <Typography variant="h5" color="primary" fontWeight={600}>
                    {clienteSeleccionado.nombre}
                  </Typography>
                </CardContent>
              </Card>
            ) : historialCompleto ? (
              <Box sx={{ height: 'calc(100vh - 280px)', overflow: 'auto' }}>
                {/* Información Principal del Cliente */}
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                      <Avatar 
                        sx={{ 
                          width: 64, 
                          height: 64, 
                          bgcolor: '#1976d2',
                          fontSize: '1.5rem'
                        }}
                      >
                        {getIniciales(historialCompleto.cliente.nombre)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h4" fontWeight={600} gutterBottom>
                          {historialCompleto.cliente.nombre}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Chip 
                            size="medium" 
                            color={historialCompleto.cliente.status === 'activo' ? 'success' : 'default'}
                            label={historialCompleto.cliente.status?.toUpperCase() || 'ACTIVO'}
                          />
                          <Typography variant="body2" color="text.secondary">
                            Cliente desde {formatearFecha(historialCompleto.cliente.createdAt)}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h6" color="primary" gutterBottom>
                          Línea de Crédito
                        </Typography>
                        <Typography variant="h4" color="primary" fontWeight={600}>
                          {formatearMoneda(historialCompleto.cliente.lineaCredito)}
                        </Typography>
                      </Box>
                    </Box>

                    <Divider sx={{ mb: 3 }} />

                    {/* Información de Contacto */}
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon color="primary" />
                          Información de Contacto
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <PhoneIcon color="action" />
                            <Typography variant="body1">{historialCompleto.cliente.telefono}</Typography>
                          </Box>
                          {historialCompleto.cliente.email && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <EmailIcon color="action" />
                              <Typography variant="body1">{historialCompleto.cliente.email}</Typography>
                            </Box>
                          )}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <LocationIcon color="action" />
                            <Typography variant="body1">{historialCompleto.cliente.direccion}</Typography>
                          </Box>
                          {historialCompleto.cliente.trabajadorAsignado && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <WorkIcon color="action" />
                              <Typography variant="body1">
                                {historialCompleto.cliente.trabajadorAsignado.nombreCompleto}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {/* Estadísticas Rápidas */}
                      <Grid item xs={12} md={6}>
                        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <BankIcon color="primary" />
                          Resumen Financiero
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e3f2fd' }}>
                              <Typography variant="h5" fontWeight={600} color="primary">
                                {historialCompleto.estadisticasGenerales.totalPrestamos}
                              </Typography>
                              <Typography variant="caption">Préstamos</Typography>
                            </Paper>
                          </Grid>
                          <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e8f5e8' }}>
                              <Typography variant="h5" fontWeight={600} color="success.main">
                                {historialCompleto.estadisticasGenerales.totalPagosRealizados}
                              </Typography>
                              <Typography variant="caption">Pagos</Typography>
                            </Paper>
                          </Grid>
                          <Grid item xs={12}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#fff3e0' }}>
                              <Typography variant="h6" fontWeight={600} color="warning.main">
                                {formatearMoneda(historialCompleto.estadisticasGenerales.totalAbonado)}
                              </Typography>
                              <Typography variant="caption">Total Abonado Históricamente</Typography>
                            </Paper>
                          </Grid>
                        </Grid>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Historial de Préstamos */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <HistoryIcon color="primary" />
                      Historial de Préstamos ({historialCompleto.historialPrestamos.length})
                    </Typography>

                    {historialCompleto.historialPrestamos.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <BankIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="body1" color="text.secondary">
                          Este cliente no tiene préstamos registrados
                        </Typography>
                      </Box>
                    ) : (
                      historialCompleto.historialPrestamos.map((item, index) => (
                        <Accordion key={item.prestamo._id} sx={{ mb: 2 }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                              <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600}>
                                  📋 {item.prestamo.numeroContrato}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {formatearMoneda(item.prestamo.monto)} • {formatearFecha(item.prestamo.fechaIngreso)}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                {getEstadoChip(item.prestamo.status)}
                                <Chip 
                                  size="small" 
                                  label={`${item.estadisticas.progreso}%`}
                                  color={item.estadisticas.progreso === 100 ? 'success' : 'primary'}
                                />
                              </Box>
                            </Box>
                          </AccordionSummary>
                          
                          <AccordionDetails>
                            {/* Estadísticas del Préstamo */}
                            <Grid container spacing={2} sx={{ mb: 3 }}>
                              <Grid item xs={3}>
                                <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#e8f5e8', borderRadius: 1 }}>
                                  <Typography variant="h6" color="success.main">{item.estadisticas.pagosCompletos}</Typography>
                                  <Typography variant="caption">Completos</Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={3}>
                                <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#fff3e0', borderRadius: 1 }}>
                                  <Typography variant="h6" color="warning.main">{item.estadisticas.pagosParciales}</Typography>
                                  <Typography variant="caption">Parciales</Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={3}>
                                <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#ffebee', borderRadius: 1 }}>
                                  <Typography variant="h6" color="error">{item.estadisticas.pagosPendientes}</Typography>
                                  <Typography variant="caption">Pendientes</Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={3}>
                                <Box sx={{ textAlign: 'center', p: 1, bgcolor: '#ffebee', borderRadius: 1 }}>
                                  <Typography variant="h6" color="error">{item.estadisticas.pagosVencidos}</Typography>
                                  <Typography variant="caption">Vencidos</Typography>
                                </Box>
                              </Grid>
                            </Grid>

                            {/* Barra de Progreso */}
                            <Box sx={{ mb: 3 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2">Progreso del Préstamo</Typography>
                                <Typography variant="body2" fontWeight={600}>{item.estadisticas.progreso}%</Typography>
                              </Box>
                              <LinearProgress 
                                variant="determinate" 
                                value={item.estadisticas.progreso} 
                                sx={{ height: 10, borderRadius: 5 }}
                              />
                            </Box>

                            {/* Tabla de Pagos */}
                            <TableContainer component={Paper} variant="outlined">
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell align="center">#</TableCell>
                                    <TableCell>Monto</TableCell>
                                    <TableCell>Estado</TableCell>
                                    <TableCell>Vencimiento</TableCell>
                                    <TableCell>Abonado</TableCell>
                                    <TableCell>Saldo</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {item.pagos.map((pago) => (
                                    <TableRow 
                                      key={pago._id}
                                      sx={{
                                        bgcolor: pago.pagado ? '#e8f5e8' : 
                                                pago.estadoPago === 'parcial' ? '#fff3e0' :
                                                clienteService.estaVencido(pago.fechaVencimiento, pago.pagado) ? '#ffebee' : 'inherit'
                                      }}
                                    >
                                      <TableCell align="center" sx={{ fontWeight: 600 }}>{pago.numeroPago}</TableCell>
                                      <TableCell>{formatearMoneda(pago.monto)}</TableCell>
                                      <TableCell>{getEstadoChip(pago.estadoPago)}</TableCell>
                                      <TableCell>{formatearFecha(pago.fechaVencimiento)}</TableCell>
                                      <TableCell>
                                        {pago.montoAbonado > 0 ? formatearMoneda(pago.montoAbonado) : '-'}
                                      </TableCell>
                                      <TableCell>
                                        {pago.saldoPendiente > 0 ? formatearMoneda(pago.saldoPendiente) : '-'}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          </AccordionDetails>
                        </Accordion>
                      ))
                    )}
                  </CardContent>
                </Card>
              </Box>
            ) : null}
          </Grid>
        </Grid>
      </Box>
    </DashboardLayout>
  );
};

export default HistorialClientesPage;