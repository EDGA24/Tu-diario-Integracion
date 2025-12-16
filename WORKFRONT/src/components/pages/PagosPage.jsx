import React, { useState, useEffect } from 'react';
import {
  Typography,Box,Tabs,
  Tab,CircularProgress,Alert,Chip, Grid,Paper,Switch,
  FormControlLabel,TextField,InputAdornment,
  Divider, Accordion,AccordionSummary,  AccordionDetails
} from '@mui/material';
import {
  Payment as PaymentIcon,
  Today as TodayIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import IconButton from '../atoms/IconButton'
import DashboardLayout from '../organisms/DashboardLayout';
import PagoCard from '../molecules/PagoCard'; 
import Card from '../atoms/Card';
import { pagoService } from '../../api/pagoService';
import { trabajadorService } from '../../api/trabajadorService';
import { cajaService } from '../../api/cajaService'; 

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PagosPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [pagos, setPagos] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoUpdate, setAutoUpdate] = useState(true);
  
  // Estados para búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [clientesEncontrados, setClientesEncontrados] = useState([]);
  
  const [stats, setStats] = useState({
    pendientesHoy: 0,
    vencidos: 0,
    pagadosHoy: 0,
    parciales: 0,
    totalPendiente: 0,
    totalParcial: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  // Actualización automática inteligente
  useEffect(() => {
    if (!autoUpdate) return;

    const tienepagosPendientes = pagos.some(pago => 
      !pago.pagado || pago.estadoPago === 'parcial'
    );
    
    if (tienepagosPendientes) {
      const interval = setInterval(fetchData, 15000);
      return () => clearInterval(interval);
    }
  }, [autoUpdate, pagos]);

  // Efecto para búsqueda en tiempo real
  useEffect(() => {
    if (searchTerm.trim().length >= 2) {
      handleSearch(searchTerm);
    } else {
      setShowSearchResults(false);
      setSearchResults([]);
      setClientesEncontrados([]);
    }
  }, [searchTerm, pagos]);

  const fetchData = async () => {
    try {
      if (pagos.length === 0) setLoading(true);
      
      const [pagosData, trabajadoresData] = await Promise.all([
        pagoService.getPagos(),
        trabajadorService.getTrabajadores()
      ]);

      setPagos(pagosData);
      setTrabajadores(trabajadoresData);
      calculateStats(pagosData);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (pagosData) => {
    const hoy = new Date();
    const inicioHoy = new Date(hoy.setHours(0, 0, 0, 0));
    const finHoy = new Date(hoy.setHours(23, 59, 59, 999));

    const stats = {
      pendientesHoy: 0,
      vencidos: 0,
      pagadosHoy: 0,
      parciales: 0,
      totalPendiente: 0,
      totalParcial: 0
    };

    pagosData.forEach(pago => {
      const fechaVencimiento = new Date(pago.fechaVencimiento);
      const fechaPago = pago.fechaPago ? new Date(pago.fechaPago) : null;
      const saldoPendiente = pago.saldoPendiente || (pago.monto - (pago.montoAbonado || 0));
      const moratorio = pago.montoMoratorio || pago.montoMoratorioCalculado || 0;
      const montoAbonado = pago.montoAbonado || 0;

      if (pago.estadoPago === 'parcial' || (montoAbonado > 0 && !pago.pagado)) {
        stats.parciales++;
        stats.totalParcial += saldoPendiente + moratorio;
      }
      else if (!pago.pagado && montoAbonado === 0) {
        stats.totalPendiente += pago.monto + moratorio;
        
        if (fechaVencimiento >= inicioHoy && fechaVencimiento <= finHoy) {
          stats.pendientesHoy++;
        }
        
        if (fechaVencimiento < inicioHoy) {
          stats.vencidos++;
        }
      }
      else if (pago.pagado && fechaPago && fechaPago >= inicioHoy && fechaPago <= finHoy) {
        stats.pagadosHoy++;
      }
    });

    setStats(stats);
  };

  const handleSearch = (termino) => {
    if (!termino || termino.trim().length < 2) {
      setShowSearchResults(false);
      setSearchResults([]);
      setClientesEncontrados([]);
      return;
    }

    const terminoLower = termino.toLowerCase().trim();
    
    // Buscar pagos que coincidan con el término
    const pagosEncontrados = pagos.filter(pago => {
      const cliente = pago.prestamo?.cliente;
      if (!cliente) return false;

      return (
        cliente.nombre?.toLowerCase().includes(terminoLower) ||
        cliente.telefono?.includes(terminoLower) ||
        pago.prestamo?.numeroContrato?.toLowerCase().includes(terminoLower) ||
        pago.prestamo?.numeroPrestamo?.toString().includes(terminoLower)
      );
    });

    // Agrupar por cliente
    const clientesMap = new Map();
    
    pagosEncontrados.forEach(pago => {
      const clienteId = pago.prestamo?.cliente?._id;
      if (!clienteId) return;

      if (!clientesMap.has(clienteId)) {
        clientesMap.set(clienteId, {
          cliente: pago.prestamo.cliente,
          pagos: [],
          estadisticas: {
            total: 0,
            pendientes: 0,
            parciales: 0,
            vencidos: 0,
            pagados: 0,
            montoPendiente: 0
          }
        });
      }

      const clienteData = clientesMap.get(clienteId);
      clienteData.pagos.push(pago);
      
      // Calcular estadísticas
      clienteData.estadisticas.total++;
      
      const hoy = new Date();
      const fechaVencimiento = new Date(pago.fechaVencimiento);
      const saldoPendiente = pago.saldoPendiente || (pago.monto - (pago.montoAbonado || 0));
      const moratorio = pago.montoMoratorio || pago.montoMoratorioCalculado || 0;
      
      if (pago.pagado) {
        clienteData.estadisticas.pagados++;
      } else if (pago.estadoPago === 'parcial' || pago.montoAbonado > 0) {
        clienteData.estadisticas.parciales++;
        clienteData.estadisticas.montoPendiente += saldoPendiente + moratorio;
      } else if (fechaVencimiento < hoy) {
        clienteData.estadisticas.vencidos++;
        clienteData.estadisticas.montoPendiente += pago.monto + moratorio;
      } else {
        clienteData.estadisticas.pendientes++;
        clienteData.estadisticas.montoPendiente += pago.monto + moratorio;
      }
    });

    const clientesArray = Array.from(clientesMap.values());
    
    setSearchResults(pagosEncontrados);
    setClientesEncontrados(clientesArray);
    setShowSearchResults(true);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setShowSearchResults(false);
    setSearchResults([]);
    setClientesEncontrados([]);
  };

  const handlePagoRegistrado = async (pagoId) => {
    const now = new Date();
    const pagosActualizados = pagos.map(pago => {
      if (pago._id === pagoId) {
        return { 
          ...pago, 
          fechaPago: now,
        };
      }
      return pago;
    });
    
    setPagos(pagosActualizados);
    calculateStats(pagosActualizados);
    
    // Si hay búsqueda activa, actualizar resultados
    if (searchTerm.trim().length >= 2) {
      handleSearch(searchTerm);
    }
    
    setTimeout(() => {
      fetchData();
    }, 2000);
  };

  const filterPagosByTab = (tabIndex) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    switch (tabIndex) {
      case 0: // Pendientes Hoy
        return pagos.filter(pago => {
          const fechaVencimiento = new Date(pago.fechaVencimiento);
          fechaVencimiento.setHours(0, 0, 0, 0);
          return (!pago.pagado || pago.estadoPago === 'parcial') && 
                 fechaVencimiento.getTime() === hoy.getTime();
        });
        
      case 1: // Vencidos
        return pagos.filter(pago => {
          const fechaVencimiento = new Date(pago.fechaVencimiento);
          return (!pago.pagado || pago.estadoPago === 'parcial') && 
                 fechaVencimiento < hoy;
        });
        
      case 2: // Pagos Parciales
        return pagos.filter(pago => 
          pago.estadoPago === 'parcial' || 
          (pago.montoAbonado > 0 && !pago.pagado)
        );
        
      case 3: // Todos Pendientes
        return pagos.filter(pago => 
          !pago.pagado || pago.estadoPago === 'parcial'
        );
        
      case 4: // Pagados Hoy
        const inicioHoy = new Date(hoy);
        const finHoy = new Date(hoy);
        finHoy.setHours(23, 59, 59, 999);
        
        return pagos.filter(pago => {
          if (!pago.pagado || !pago.fechaPago) return false;
          const fechaPago = new Date(pago.fechaPago);
          return fechaPago >= inicioHoy && fechaPago <= finHoy && pago.estadoPago === 'completo';
        });
        
      default:
        return [];
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const tienepagosPendientes = pagos.some(pago => 
    !pago.pagado || pago.estadoPago === 'parcial'
  );

  if (loading && pagos.length === 0) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  const pagosFiltrados = filterPagosByTab(tabValue);

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e3c72' }}>
           Gestión de Pagos
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={autoUpdate}
                onChange={(e) => setAutoUpdate(e.target.checked)}
                size="small"
              />
            }
            label="Auto-actualizar"
          />
          
          <IconButton onClick={fetchData} color="primary" tooltip="Actualizar">
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {/* BUSCADOR */}
      <Card sx={{ mb: 4 }}>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SearchIcon color="primary" />
            Buscar Cliente
          </Typography>
          
          <TextField
            fullWidth
            placeholder="Buscar por nombre, teléfono o número de préstamo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton onClick={handleClearSearch} size="small">
                    <ClearIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          {showSearchResults && (
            <Box>
              <Divider sx={{ my: 2 }} />
              
              {clientesEncontrados.length === 0 ? (
                <Alert severity="info">
                  No se encontraron clientes que coincidan con "{searchTerm}"
                </Alert>
              ) : (
                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 2 }}>
                    📊 Resultados encontrados: {clientesEncontrados.length} cliente(s) con {searchResults.length} pago(s)
                  </Typography>

                  {clientesEncontrados.map((clienteData, index) => (
                    <Accordion key={clienteData.cliente._id} sx={{ mb: 2 }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          <PersonIcon color="primary" />
                          
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" fontWeight={600}>
                              {clienteData.cliente.nombre}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              📞 {clienteData.cliente.telefono}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {clienteData.estadisticas.pendientes > 0 && (
                              <Chip 
                                size="small" 
                                label={`${clienteData.estadisticas.pendientes} pendientes`} 
                                color="primary" 
                              />
                            )}
                            {clienteData.estadisticas.vencidos > 0 && (
                              <Chip 
                                size="small" 
                                label={`${clienteData.estadisticas.vencidos} vencidos`} 
                                color="error" 
                              />
                            )}
                            {clienteData.estadisticas.parciales > 0 && (
                              <Chip 
                                size="small" 
                                label={`${clienteData.estadisticas.parciales} parciales`} 
                                color="warning" 
                              />
                            )}
                            {clienteData.estadisticas.montoPendiente > 0 && (
                              <Chip 
                                size="small" 
                                label={formatCurrency(clienteData.estadisticas.montoPendiente)} 
                                color="secondary" 
                                variant="outlined"
                              />
                            )}
                          </Box>
                        </Box>
                      </AccordionSummary>
                      
                      <AccordionDetails>
                        <Typography variant="subtitle2" sx={{ mb: 2 }}>
                          📋 Pagos de {clienteData.cliente.nombre} ({clienteData.pagos.length} total)
                        </Typography>
                        
                        {clienteData.pagos
                          .sort((a, b) => new Date(a.fechaVencimiento) - new Date(b.fechaVencimiento))
                          .map(pago => (
                            <PagoCard
                              key={pago._id}
                              pago={pago}
                              trabajadores={trabajadores}
                              onPagoRegistrado={handlePagoRegistrado}
                            />
                          ))}
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Card>

      {!showSearchResults && (
        <>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {autoUpdate && tienepagosPendientes && (
            <Alert severity="info" sx={{ mb: 3 }}>
              🔄 Actualización automática activada (cada 15 segundos mientras haya pagos pendientes)
            </Alert>
          )}

          {/* Estadísticas */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={2.4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e3f2fd' }}>
                <TodayIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="primary">
                  {stats.pendientesHoy}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pendientes Hoy
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={2.4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#ffebee' }}>
                <ScheduleIcon color="error" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="error">
                  {stats.vencidos}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Vencidos
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={2.4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#fff3e0' }}>
                <TrendingUpIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="warning.main">
                  {stats.parciales}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pagos Parciales
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={2.4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e8f5e8' }}>
                <CheckIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight={600} color="success.main">
                  {stats.pagadosHoy}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pagados Hoy
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={2.4}>
              <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#f3e5f5' }}>
                <PaymentIcon color="secondary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h6" fontWeight={600} color="secondary.main">
                  {formatCurrency(stats.totalPendiente + stats.totalParcial)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Pendiente
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Tabs */}
          <Card>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs 
                value={tabValue} 
                onChange={(e, newValue) => setTabValue(newValue)}
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Pendientes Hoy
                      <Chip size="small" label={stats.pendientesHoy} color="primary" />
                    </Box>
                  } 
                />
                <Tab 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Vencidos
                      <Chip size="small" label={stats.vencidos} color="error" />
                    </Box>
                  } 
                />
                <Tab 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Pagos Parciales
                      <Chip size="small" label={stats.parciales} color="warning" />
                    </Box>
                  } 
                />
                <Tab label="Todos Pendientes" />
                <Tab 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Pagados Hoy
                      <Chip size="small" label={stats.pagadosHoy} color="success" />
                    </Box>
                  } 
                />
              </Tabs>
            </Box>

            {/* Paneles de Pestañas */}
            <TabPanel value={tabValue} index={0}>
              {pagosFiltrados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <TodayIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No hay pagos pendientes para hoy
                  </Typography>
                </Box>
              ) : (
                pagosFiltrados.map(pago => (
                  <PagoCard
                    key={pago._id}
                    pago={pago}
                    trabajadores={trabajadores}
                    onPagoRegistrado={handlePagoRegistrado}
                  />
                ))
              )}
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              {pagosFiltrados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    ¡Excelente! No hay pagos vencidos
                  </Typography>
                </Box>
              ) : (
                pagosFiltrados.map(pago => (
                  <PagoCard
                    key={pago._id}
                    pago={pago}
                    trabajadores={trabajadores}
                    onPagoRegistrado={handlePagoRegistrado}
                  />
                ))
              )}
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              {pagosFiltrados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <TrendingUpIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No hay pagos parciales registrados
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Los pagos con abonos aparecerán aquí
                  </Typography>
                </Box>
              ) : (
                <>
                  <Alert severity="info" sx={{ mb: 3 }}>
                    ℹ️ Estos pagos tienen abonos parciales. Puedes completar el pago del saldo restante.
                  </Alert>
                  {pagosFiltrados.map(pago => (
                    <PagoCard
                      key={pago._id}
                      pago={pago}
                      trabajadores={trabajadores}
                      onPagoRegistrado={handlePagoRegistrado}
                    />
                  ))}
                </>
              )}
            </TabPanel>

            <TabPanel value={tabValue} index={3}>
              {pagosFiltrados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    ¡Todos los pagos están al día!
                  </Typography>
                </Box>
              ) : (
                pagosFiltrados.map(pago => (
                  <PagoCard
                    key={pago._id}
                    pago={pago}
                    trabajadores={trabajadores}
                    onPagoRegistrado={handlePagoRegistrado}
                  />
                ))
              )}
            </TabPanel>

            <TabPanel value={tabValue} index={4}>
              {pagosFiltrados.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <PaymentIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No se han registrado pagos completos hoy
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Los pagos completados aparecerán aquí
                  </Typography>
                </Box>
              ) : (
                pagosFiltrados.map(pago => (
                  <PagoCard
                    key={pago._id}
                    pago={pago}
                    trabajadores={trabajadores}
                    onPagoRegistrado={handlePagoRegistrado}
                  />
                ))
              )}
            </TabPanel>
          </Card>
        </>
      )}
    </DashboardLayout>
  );
};

export default PagosPage;