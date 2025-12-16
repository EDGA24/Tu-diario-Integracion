import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Grid,Typography, 
  Box,Alert, 
  CircularProgress,  List,  ListItem,  ListItemText,ListItemAvatar,
Avatar,  Chip,  Button,  Paper,  Divider
} from '@mui/material';
import {
  People as PeopleIcon,
  AccountBalance as LoanIcon,
  Payment as PaymentIcon,
  Warning as WarningIcon,
  AttachMoney as MoneyIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import DashboardLayout from '../organisms/DashboardLayout';
import StatsCard from '../molecules/StatsCard';
import Card from '../atoms/Card';
import { dashboardService } from '../../api/dashboardService';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [actividad, setActividad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
    
    // Actualizar datos cada 30 segundos
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);


  const handleRefresh = () => {
    fetchDashboardData();
  };

  const fetchDashboardData = async () => {
    try {
      const [estadisticas, actividadReciente] = await Promise.all([
        dashboardService.getEstadisticas(),
        dashboardService.getActividadReciente()
      ]);
      
      setStats(estadisticas);
      setActividad(actividadReciente);
      setError('');
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getIniciales = (nombre) => {
    return nombre.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  // ✅ Función mejorada para obtener colores de status
  const getStatusColor = (status) => {
    const colors = {
      activo: 'success',
      pagado: 'success',
      moroso: 'error',
      vencido: 'error',
      parcial: 'warning',
      completado: 'success',
      bloqueado: 'error',
      renovacion: 'info'
    };
    return colors[status] || 'default';
  };

  // ✅ Función para obtener el color del status del cliente
  const getClienteStatusColor = (status) => {
    const colors = {
      activo: '#4caf50',
      moroso: '#f44336',
      bloqueado: '#ff9800',
      renovacion: '#2196f3'
    };
    return colors[status] || '#1976d2';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={40} />
        </Box>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={fetchDashboardData}>
          Reintentar
        </Button>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72' }}>
           Dashboard
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button 
            variant="outlined" 
            size="small" 
            onClick={handleRefresh}
            disabled={loading}
          >
             Actualizar
          </Button>
          <Typography variant="body2" color="text.secondary">
            Última actualización: {new Date().toLocaleTimeString('es-MX')}
          </Typography>
        </Box>
      </Box>

      {/* Alertas importantes */}
      {(stats.pagosVencidos > 0 || stats.clientesMorosos > 0) && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          ⚠️ Atención requerida: {stats.pagosVencidos} pagos vencidos, {stats.clientesMorosos} clientes morosos
        </Alert>
      )}

      {/* Estadísticas principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Total Clientes"
            value={stats.totalClientes}
            icon={<PeopleIcon fontSize="large" />}
            color="#1e3c72"
            subtitle={`${stats.clientesActivos} activos`}
            onClick={() => navigate('/clientes')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Préstamos Activos"
            value={stats.prestamosActivos}
            icon={<LoanIcon fontSize="large" />}
            color="#2a5298"
            subtitle={`${stats.totalPrestamos} total`}
            onClick={() => navigate('/prestamos')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Pagos Hoy"
            value={stats.pagosPendientesHoy}
            icon={<PaymentIcon fontSize="large" />}
            color="#4caf50"
            subtitle={`${stats.pagosCompletadosHoy} completados`}
            onClick={() => navigate('/pagos')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Alertas"
            value={stats.resumen.alertas}
            icon={<WarningIcon fontSize="large" />}
            color="#f44336"
            subtitle="Requieren atención"
            onClick={() => navigate('/pagos', { state: { tab: 1 } })}
          />
        </Grid>
      </Grid>

      {/* Segunda fila de estadísticas - MEJORADA CON MEJOR DISTRIBUCIÓN */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ 
            p: 3, 
            textAlign: 'center', 
            bgcolor: '#e8f5e8',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <MoneyIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h6" fontWeight={600} color="success.main">
              {dashboardService.formatearMoneda(stats.montoCobradoHoy)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cobrado Hoy
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Paper sx={{ 
            p: 3, 
            textAlign: 'center', 
            bgcolor: '#fff3e0',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <ScheduleIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h6" fontWeight={600} color="warning.main">
              {dashboardService.formatearMoneda(stats.montoPendiente)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pendiente de Cobro
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Paper sx={{ 
            p: 3, 
            textAlign: 'center', 
            bgcolor: '#f3e5f5',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <CheckIcon color="secondary" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h6" fontWeight={600} color="secondary.main">
              {stats.resumen.rendimiento}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tasa de Éxito
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* NUEVA DISTRIBUCIÓN - LAYOUT BALANCEADO */}
      <Grid container spacing={4} sx={{ maxWidth: '100%', width: '100%' }}>
        {/* Acciones Rápidas - COMPACTO A LA IZQUIERDA */}
        <Grid item xs={12} lg={3.5}>
          <Card sx={{ height: 'fit-content' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
              ⚡ Acciones Rápidas
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} lg={12}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/clientes/nuevo')}
                  sx={{ 
                    background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600
                  }}
                >
                  Nuevo Cliente
                </Button>
              </Grid>
              
              <Grid item xs={12} sm={6} lg={12}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<LoanIcon />}
                  onClick={() => navigate('/prestamos/nuevo')}
                  color="secondary"
                  sx={{ py: 1.5, fontSize: '1rem', fontWeight: 600 }}
                >
                  Nuevo Préstamo
                </Button>
              </Grid>
              
              <Grid item xs={12} sm={6} lg={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PaymentIcon />}
                  onClick={() => navigate('/pagos')}
                  sx={{ py: 1.5, fontSize: '1rem', fontWeight: 600 }}
                >
                  Gestionar Pagos
                </Button>
              </Grid>
              
              <Grid item xs={12} sm={6} lg={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ViewIcon />}
                  onClick={() => navigate('/clientes/historial')}
                  color="info"
                  sx={{ py: 1.5, fontSize: '1rem', fontWeight: 600 }}
                >
                  Historial Clientes
                </Button>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Información básica */}
            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              📊 Información General
            </Typography>
            
            <Paper sx={{ 
              p: 3, 
              textAlign: 'center', 
              bgcolor: '#f8f9fa',
              borderRadius: 2,
              border: '1px solid #e9ecef'
            }}>
              <Typography variant="h4" color="primary" fontWeight={700} sx={{ mb: 1 }}>
                {stats.totalTrabajadores}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                Trabajadores Activos
              </Typography>
            </Paper>
          </Card>
        </Grid>

        {/* Últimos Préstamos - MÁS ANCHO CON ESPACIO A LA DERECHA */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ 
            width: '125%', 
            maxWidth: '990px', // Ancho máximo definido
            minWidth: { xs: '100%', sm: '500px', lg: '600px' }, // Responsive min-width
            '@media (min-width: 1200px)': {
              minWidth: '750px' // En pantallas grandes, más ancho
            }
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <LoanIcon color="primary" />
                Últimos Préstamos
              </Typography>
              <Button 
                variant="outlined" 
                size="small"
                onClick={() => navigate('/prestamos')}
                endIcon={<ViewIcon />}
              >
                Ver Todos
              </Button>
            </Box>
            
            {stats.ultimosPrestamos.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <LoanIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
                <Typography variant="h6" gutterBottom>No hay préstamos registrados</Typography>
                <Typography variant="body2">Los nuevos préstamos aparecerán aquí</Typography>
              </Box>
            ) : (
              <Box sx={{ maxHeight: 520, overflowY: 'auto' }}>
                {stats.ultimosPrestamos.map((prestamo, index) => (
                  <Box
                    key={prestamo._id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      p: { xs: 2, sm: 2.5, lg: 3.5 }, // Padding responsive
                      mb: 2,
                      border: '1px solid #e0e0e0',
                      borderRadius: 3,
                      bgcolor: '#fafafa',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      minHeight: '100px',
                      width: '100%', // Asegurar que ocupe todo el ancho
                      '&:hover': {
                        bgcolor: '#f0f7ff',
                        borderColor: '#1976d2',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(25, 118, 210, 0.15)'
                      },
                      '&:last-child': { mb: 0 }
                    }}
                    onClick={() => navigate(`/prestamos`)}
                  >
                    {/* Avatar del cliente */}
                    <Avatar 
                      sx={{ 
                        bgcolor: getClienteStatusColor(prestamo.clienteStatus),
                        width: 60,
                        height: 60,
                        fontSize: '1.4rem',
                        fontWeight: 700,
                        mr: 4,
                        boxShadow: 3
                      }}
                    >
                      {getIniciales(prestamo.cliente)}
                    </Avatar>

                    {/* Información principal - MEJOR DISTRIBUCIÓN HORIZONTAL */}
                    <Box sx={{ flex: 1, minWidth: 0 }}> {/* minWidth: 0 permite que se contraiga */}
                      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, truncate: true }}>
                        {prestamo.cliente}
                      </Typography>
                      
                      {/* Información en una sola línea para aprovechar el espacio */}
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: { xs: 2, sm: 3, lg: 4 }, 
                        mb: 1.5, 
                        flexWrap: { xs: 'wrap', lg: 'nowrap' }, // Wrap en mobile, no wrap en desktop
                        justifyContent: 'space-between',
                        width: '100%'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flex: { lg: 1 }, minWidth: 'max-content' }}>
                          <PhoneIcon fontSize="medium" color="action" />
                          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                            {prestamo.telefono}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flex: { lg: 1 }, minWidth: 'max-content' }}>
                          <CalendarIcon fontSize="medium" color="action" />
                          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                            {dashboardService.formatearFecha(prestamo.fechaIngreso)}
                          </Typography>
                        </Box>
                        {/* Status chip movido aquí para mejor distribución */}
                        <Box sx={{ flex: 'none' }}>
                          <Chip 
                            size="medium" 
                            label={prestamo.clienteStatus || 'activo'} 
                            sx={{ 
                              bgcolor: getClienteStatusColor(prestamo.clienteStatus),
                              color: 'white',
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              px: 1
                            }}
                          />
                        </Box>
                      </Box>
                    </Box>

                    {/* Monto - MÁS SEPARADO */}
                    <Box sx={{ textAlign: 'right', ml: { xs: 2, lg: 4 }, minWidth: { xs: '120px', lg: '150px' } }}>
                      <Typography 
                        variant="h4" 
                        sx={{ 
                          fontWeight: 700,
                          color: '#1e3c72',
                          mb: 0.5
                        }}
                      >
                        {dashboardService.formatearMoneda(prestamo.monto)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
                        Monto del Préstamo
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default DashboardPage;