import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Button,
  TextField,
  MenuItem,
  Divider
} from '@mui/material';
import {
  AttachMoney,
  People,
  AccountBalance,
  Assignment,
  CheckCircle,
  Warning,
  Refresh
} from '@mui/icons-material';
import DashboardLayout from '../organisms/DashboardLayout';
import { trabajadorService } from '../../api/trabajadorService';

const RecoleccionTrabajadorPage = () => {
  const [loading, setLoading] = useState(true);
  const [trabajadores, setTrabajadores] = useState([]);
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [rangoFecha, setRangoFecha] = useState('hoy');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  useEffect(() => {
    cargarTrabajadores();
  }, []);

  useEffect(() => {
    if (trabajadorSeleccionado) {
      cargarDashboard();
    }
  }, [trabajadorSeleccionado, rangoFecha, fechaInicio, fechaFin]);

  const cargarTrabajadores = async () => {
    try {
      const data = await trabajadorService.getTrabajadores();
      const activos = data.filter(t => t.activo);
      setTrabajadores(activos);
      
      if (activos.length > 0) {
        setTrabajadorSeleccionado(activos[0]._id);
      }
    } catch (error) {
      console.error('Error al cargar trabajadores:', error);
      alert('Error al cargar trabajadores');
    }
  };

  const cargarDashboard = async () => {
    try {
      setLoading(true);
      
      let inicio = null;
      let fin = null;

      switch (rangoFecha) {
        case 'hoy':
          inicio = new Date().setHours(0, 0, 0, 0);
          fin = new Date().setHours(23, 59, 59, 999);
          break;
        case 'semana':
          const hoy = new Date();
          inicio = new Date(hoy.setDate(hoy.getDate() - hoy.getDay()));
          inicio.setHours(0, 0, 0, 0);
          fin = new Date();
          fin.setHours(23, 59, 59, 999);
          break;
        case 'mes':
          inicio = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
          fin = new Date();
          fin.setHours(23, 59, 59, 999);
          break;
        case 'personalizado':
          if (fechaInicio && fechaFin) {
            inicio = new Date(fechaInicio);
            fin = new Date(fechaFin);
            fin.setHours(23, 59, 59, 999);
          }
          break;
      }

      const data = await trabajadorService.getDashboardTrabajador(
        trabajadorSeleccionado,
        inicio ? new Date(inicio).toISOString() : null,
        fin ? new Date(fin).toISOString() : null
      );
      
      setDashboardData(data);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
      alert('Error al cargar dashboard del trabajador');
    } finally {
      setLoading(false);
    }
  };

  const formatearMoneda = (monto) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatearHora = (fecha) => {
    return new Date(fecha).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getColorStatus = (status) => {
    const colores = {
      'activo': 'success',
      'moroso': 'error',
      'pagado': 'info',
      'bloqueado': 'warning'
    };
    return colores[status] || 'default';
  };

  if (trabajadores.length === 0 && !loading) {
    return (
      <DashboardLayout>
        <Container maxWidth="lg">
          <Alert severity="warning">
            No hay trabajadores activos en el sistema
          </Alert>
        </Container>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Container maxWidth="lg">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Dashboard de Recolección
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={cargarDashboard}
          >
            Actualizar
          </Button>
        </Box>

        {/* Selector de Trabajador y Rango de Fecha */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Trabajador"
              value={trabajadorSeleccionado}
              onChange={(e) => setTrabajadorSeleccionado(e.target.value)}
            >
              {trabajadores.map((trabajador) => (
                <MenuItem key={trabajador._id} value={trabajador._id}>
                  {trabajador.nombreCompleto}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Rango de Fecha"
              value={rangoFecha}
              onChange={(e) => setRangoFecha(e.target.value)}
            >
              <MenuItem value="hoy">Hoy</MenuItem>
              <MenuItem value="semana">Esta Semana</MenuItem>
              <MenuItem value="mes">Este Mes</MenuItem>
              <MenuItem value="personalizado">Personalizado</MenuItem>
            </TextField>
          </Grid>
          {rangoFecha === 'personalizado' && (
            <>
              <Grid item xs={6} md={2}>
                <TextField
                  fullWidth
                  type="date"
                  label="Fecha Inicio"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <TextField
                  fullWidth
                  type="date"
                  label="Fecha Fin"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </>
          )}
        </Grid>

        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : dashboardData ? (
          <>
            {/* Tarjetas de Resumen */}
            <Grid container spacing={3} mb={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography color="textSecondary" gutterBottom variant="subtitle2">
                          Asignado de Caja
                        </Typography>
                        <Typography variant="h5">
                          {formatearMoneda(dashboardData.resumen.asignacionCaja.montoAsignado)}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Balance: {formatearMoneda(dashboardData.resumen.asignacionCaja.balance)}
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
                          Recaudado Hoy
                        </Typography>
                        <Typography variant="h5" color="success.main">
                          {formatearMoneda(dashboardData.resumen.totalRecaudadoHoy)}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {dashboardData.pagos.length} pagos
                        </Typography>
                      </Box>
                      <AttachMoney color="success" />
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
                          Clientes
                        </Typography>
                        <Typography variant="h5">
                          {dashboardData.resumen.totalClientes}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Asignados
                        </Typography>
                      </Box>
                      <People color="info" />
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
                          Préstamos Activos
                        </Typography>
                        <Typography variant="h5">
                          {dashboardData.resumen.prestamosActivos}
                        </Typography>
                        <Typography variant="caption" color="warning.main">
                          {dashboardData.resumen.pagosPendientesHoy} pendientes hoy
                        </Typography>
                      </Box>
                      <Assignment color="warning" />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Tabs */}
            <Paper sx={{ mb: 3 }}>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                <Tab label="Pagos Recolectados" />
                <Tab label="Préstamos Activos" />
                <Tab label="Clientes" />
              </Tabs>
            </Paper>

            {/* Tab 0: Pagos Recolectados */}
            {tabValue === 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Pagos Recolectados
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {dashboardData.pagos.length === 0 ? (
                    <Alert severity="info">No hay pagos recolectados en este período</Alert>
                  ) : (
                    <>
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Fecha/Hora</TableCell>
                              <TableCell>Cliente</TableCell>
                              <TableCell>Préstamo</TableCell>
                              <TableCell align="right">Monto Abonado</TableCell>
                              <TableCell align="center">Estado</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {dashboardData.pagos.map((pago) => (
                              <TableRow key={pago._id}>
                                <TableCell>
                                  <Typography variant="body2">
                                    {formatearFecha(pago.fechaPago)}
                                  </Typography>
                                  <Typography variant="caption" color="textSecondary">
                                    {formatearHora(pago.fechaPago)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {pago.prestamo?.cliente?.nombre}
                                  </Typography>
                                  <Typography variant="caption" color="textSecondary">
                                    {pago.prestamo?.cliente?.telefono}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="caption">
                                    {pago.prestamo?.numeroContrato}
                                  </Typography>
                                </TableCell>
                                <TableCell align="right">
                                  <Typography variant="body1" color="success.main" fontWeight="600">
                                    {formatearMoneda(pago.montoAbonado)}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    label={pago.pagado ? 'Completo' : pago.estadoPago}
                                    color={pago.pagado ? 'success' : 'warning'}
                                    size="small"
                                    icon={pago.pagado ? <CheckCircle /> : <Warning />}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                      
                      <Box mt={2} p={2} bgcolor="primary.main" borderRadius={1}>
                        <Typography variant="h6" color="white">
                          Total Recaudado: {formatearMoneda(dashboardData.resumen.totalRecaudadoHoy)}
                        </Typography>
                      </Box>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 1: Préstamos Activos */}
            {tabValue === 1 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Préstamos Activos
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {dashboardData.prestamos.length === 0 ? (
                    <Alert severity="info">No hay préstamos activos</Alert>
                  ) : (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Contrato</TableCell>
                            <TableCell>Cliente</TableCell>
                            <TableCell>Tipo</TableCell>
                            <TableCell align="right">Monto</TableCell>
                            <TableCell align="right">Plazo</TableCell>
                            <TableCell align="center">Estado</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dashboardData.prestamos.map((prestamo) => (
                            <TableRow key={prestamo._id}>
                              <TableCell>
                                <Typography variant="body2" fontWeight="600">
                                  {prestamo.numeroContrato}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {prestamo.cliente?.nombre}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {prestamo.cliente?.telefono}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={prestamo.tipoPrestamo}
                                  size="small"
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body2" fontWeight="600">
                                  {formatearMoneda(prestamo.monto)}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                {prestamo.plazo} {prestamo.tipoPrestamo === 'semanal' ? 'semanas' : 'días'}
                              </TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={prestamo.status}
                                  color={getColorStatus(prestamo.status)}
                                  size="small"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 2: Clientes */}
            {tabValue === 2 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Clientes Asignados
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {dashboardData.clientes.length === 0 ? (
                    <Alert severity="info">No hay clientes asignados</Alert>
                  ) : (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Teléfono</TableCell>
                            <TableCell align="center">Estado</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dashboardData.clientes.map((cliente) => (
                            <TableRow key={cliente._id}>
                              <TableCell>
                                <Typography variant="body2">
                                  {cliente.nombre}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {cliente.telefono}
                                </Typography>
                              </TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={cliente.status}
                                  color={getColorStatus(cliente.status)}
                                  size="small"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Alert severity="info">
            Selecciona un trabajador para ver su dashboard
          </Alert>
        )}
      </Container>
    </DashboardLayout>
  );
};

export default RecoleccionTrabajadorPage;