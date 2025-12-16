import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Box, 
  Fab, 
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
  LinearProgress,
  Tooltip,
  TextField,
  MenuItem
} from '@mui/material';
import { 
  Add as AddIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
  AccountBalance as LoanIcon,
  Today as TodayIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../organisms/DashboardLayout';
import Card from '../atoms/Card';
import { prestamoService } from '../../api/prestamoService';

const PrestamosPage = () => {
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos'); // 'todos', 'semanal', 'diario'
  const navigate = useNavigate();

  useEffect(() => {
    fetchPrestamos();
    
    // Actualizar cada 30 segundos para reflejar nuevos pagos
    const interval = setInterval(fetchPrestamos, 30000);
    
    return () => clearInterval(interval);
  }, [filtroTipo]); // Agregar filtroTipo como dependencia

  const fetchPrestamos = async () => {
    try {
      setLoading(true);
      const tipoPrestamo = filtroTipo === 'todos' ? null : filtroTipo;
      const data = await prestamoService.getPrestamosConProgreso(tipoPrestamo);
      setPrestamos(data);
    } catch (error) {
      console.error('Error fetching préstamos:', error);
      setError('Error al cargar la lista de préstamos');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      activo: 'success',
      pagado: 'info',
      moroso: 'error',
      renovado: 'warning',
      cancelado: 'default'
    };
    return colors[status] || 'default';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  const getProgressColor = (progreso) => {
    if (progreso >= 80) return 'success';
    if (progreso >= 50) return 'warning';
    return 'primary';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72' }}>
          Préstamos {prestamos.length}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* NUEVO: Filtro por tipo */}
          <TextField
            select
            size="small"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="todos">Todos</MenuItem>
            <MenuItem value="semanal">Semanales</MenuItem>
            <MenuItem value="diario">Diarios</MenuItem>
          </TextField>
          
          <IconButton onClick={fetchPrestamos} color="primary" title="Actualizar">
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        {prestamos.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <LoanIcon sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" sx={{ mb: 2 }}>
              No hay préstamos registrados
              {filtroTipo !== 'todos' && ` (${filtroTipo}s)`}
            </Typography>
            <Typography>
              {filtroTipo === 'todos' 
                ? 'Haz clic en el botón "+" para crear el primer préstamo'
                : `No hay préstamos ${filtroTipo}s registrados`
              }
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Contrato</strong></TableCell>
                  <TableCell><strong>Cliente</strong></TableCell>
                  <TableCell><strong>Tipo</strong></TableCell> {/* NUEVA COLUMNA */}
                  <TableCell><strong>Monto</strong></TableCell>
                  <TableCell><strong>Total a Pagar</strong></TableCell>
                  <TableCell><strong>Pago por Período</strong></TableCell> {/* ACTUALIZADA */}
                  <TableCell><strong>Progreso</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Fecha</strong></TableCell>
                  <TableCell><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {prestamos.map((prestamo) => {
                  const esDiario = prestamo.tipoPrestamo === 'diario';
                  const esSemanal = prestamo.tipoPrestamo === 'semanal';
                  
                  // Calcular totales según tipo
                  let montoTotal, montoPorPeriodo, unidadTiempo;
                  
                  if (esDiario) {
                    const porcentaje = prestamo.configuracionDiaria?.porcentajeInteres || 20;
                    montoTotal = prestamo.monto * (1 + (porcentaje / 100));
                    montoPorPeriodo = prestamo.montoDiario || 0;
                    unidadTiempo = 'día';
                  } else {
                    montoTotal = prestamo.monto * 1.5; // 50% para semanales
                    montoPorPeriodo = prestamo.montoSemanal || 0;
                    unidadTiempo = 'semana';
                  }
                  
                  const progreso = prestamo.progreso || 0;
                  
                  return (
                    <TableRow key={prestamo._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500} color="primary">
                          {prestamo.numeroContrato}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {prestamo.cliente?.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {prestamo.cliente?.telefono}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      {/* NUEVA: Columna de Tipo */}
                      <TableCell>
                        <Chip 
                          label={esDiario ? 'DIARIO' : 'SEMANAL'}
                          color={esDiario ? 'success' : 'primary'}
                          size="small"
                          icon={esDiario ? <TodayIcon /> : <ScheduleIcon />}
                        />
                        <Typography variant="caption" display="block" color="text.secondary">
                          {esDiario ? `${prestamo.configuracionDiaria?.porcentajeInteres || 20}%` : '50%'} interés
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2" fontWeight={500} color="success.main">
                          {formatCurrency(prestamo.monto)}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {formatCurrency(montoTotal)}
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          +{formatCurrency(montoTotal - prestamo.monto)} interés
                        </Typography>
                      </TableCell>
                      
                      {/* ACTUALIZADA: Columna de Pago por Período */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {formatCurrency(montoPorPeriodo || 0)}
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          por {unidadTiempo}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ width: 100 }}>
                          <Tooltip title={`${prestamo.pagosPagados || 0} de ${prestamo.totalPagos || 0} pagos (${Math.round(progreso)}%)`}>
                            <LinearProgress 
                              variant="determinate" 
                              value={progreso}
                              color={getProgressColor(progreso)}
                              sx={{ 
                                height: 8, 
                                borderRadius: 4,
                                mb: 0.5
                              }}
                            />
                          </Tooltip>
                          <Typography variant="caption" color="text.secondary" display="block" textAlign="center">
                            {prestamo.pagosPagados || 0}/{prestamo.totalPagos || 0} {esDiario ? 'días' : 'semanas'}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Chip 
                          label={prestamo.status} 
                          color={getStatusColor(prestamo.status)}
                          size="small"
                        />
                        {/* Mostrar si puede renovar */}
                        {prestamo.puedeRenovar && (
                          <Chip 
                            label="Puede renovar" 
                            color="info" 
                            size="small" 
                            sx={{ ml: 1 }}
                          />
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(prestamo.fechaIngreso)}
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          Termina: {formatDate(prestamo.fechaTermino)}
                        </Typography>
                      </TableCell>
                      
                      <TableCell>
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={() => navigate(`/prestamos/${prestamo._id}`)}
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                        
                        {/* Botón específico para pagos diarios */}
                        {esDiario && (
                          <IconButton 
                            size="small" 
                            color="success"
                            onClick={() => navigate(`/pagos-diarios?prestamo=${prestamo._id}`)}
                            title="Ver pagos diarios"
                          >
                            <TodayIcon fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Fab
        color="primary"
        aria-label="add"
        onClick={() => navigate('/prestamos/nuevo')}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        }}
      >
        <AddIcon />
      </Fab>
    </DashboardLayout>
  );
};

export default PrestamosPage;