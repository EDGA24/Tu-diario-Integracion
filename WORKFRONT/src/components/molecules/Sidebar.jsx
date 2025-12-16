import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Collapse,
  ListItemButton
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  AccountBalance as LoanIcon,
  Payment as PaymentIcon,
  Work as WorkIcon,
  PersonAdd as PersonAddIcon,
  Assessment as ReportIcon,
  History as HistoryIcon,
  Search as SearchIcon,
  PersonSearch as PersonSearchIcon,
  Add as AddIcon,
  CreditCard as CreditCardIcon,
  BarChart as BarChartIcon,
  ExpandLess,
  ExpandMore
} from '@mui/icons-material';
import AdfScannerIcon from '@mui/icons-material/AdfScanner';
import { useNavigate, useLocation } from 'react-router-dom';

const SIDEBAR_WIDTH = 280;

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [clientesExpanded, setClientesExpanded] = useState(
    location.pathname.startsWith('/clientes')
  );
  const [reportesExpanded, setReportesExpanded] = useState(
    location.pathname.startsWith('/reportes')
  );

  const handleNavigation = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const handleClientesToggle = () => {
    setClientesExpanded(!clientesExpanded);
  };

  const handleReportesToggle = () => {
    setReportesExpanded(!reportesExpanded);
  };

  // Items del menú principal
  const mainMenuItems = [
    { text: 'Préstamos', icon: <LoanIcon />, path: '/prestamos' },
    { text: 'Pagos', icon: <PaymentIcon />, path: '/pagos' },
    { text: 'Trabajadores', icon: <WorkIcon />, path: '/trabajadores' },
    { text: 'Moratorios', icon: <PersonAddIcon />, path: '/moratorios' },
    { text: 'Caja', icon: <AdfScannerIcon />, path: '/caja' },
    { text: 'DashTrabajadores', icon: <AdfScannerIcon />, path: '/DashTrabajador' },
    { text: 'Recolección Trabajadores', icon: <AdfScannerIcon />, path: '/recoleccion-trabajador' }
    

  ];

  // Submenu de clientes
  const clientesSubmenu = [
    { 
      text: 'Lista de Clientes', 
      icon: <PeopleIcon />, 
      path: '/clientes',
      description: 'Ver todos los clientes'
    },
    { 
      text: 'Nuevo Cliente', 
      icon: <AddIcon />, 
      path: '/clientes/nuevo',
      description: 'Registrar cliente nuevo'
    },
    { 
      text: 'Historial y Búsqueda', 
      icon: <SearchIcon />, 
      path: '/clientes/historial',
      description: 'Buscar cliente y ver historial'
    }
  ];

  // Submenu de reportes
  const reportesSubmenu = [
    { 
      text: 'Tarjetas de Pago', 
      icon: <CreditCardIcon />, 
      path: '/reportes/tarjetas-pago',
      description: 'Generar tarjetas de control de pagos'
    },
  ];

  const isClientesActive = location.pathname.startsWith('/clientes');
  const isReportesActive = location.pathname.startsWith('/reportes');

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: '#f8f9fa',
          borderRight: '1px solid #e0e0e0',
          top: '64px', // ✅ REVERTIDO: Volver a poner debajo del navbar
          height: 'calc(100vh - 64px)', // ✅ AJUSTADO: Altura menos el navbar
          position: 'fixed', // ✅ MANTENER: Posición fija
        },
      }}
    >
      <Box sx={{ overflow: 'auto', pt: 2, height: '100%' }}>
        <List>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => handleNavigation('/dashboard')}
            sx={{
              mx: 1,
              mb: 0.5,
              borderRadius: 2,
              backgroundColor: location.pathname === '/dashboard' ? 'rgba(30, 60, 114, 0.1)' : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(30, 60, 114, 0.05)',
              },
              '& .MuiListItemIcon-root': {
                color: location.pathname === '/dashboard' ? '#1e3c72' : '#666',
              },
              '& .MuiListItemText-primary': {
                color: location.pathname === '/dashboard' ? '#1e3c72' : '#333',
                fontWeight: location.pathname === '/dashboard' ? 600 : 400,
              }
            }}
          >
            <ListItemIcon><DashboardIcon /></ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Clientes con submenu */}
          <ListItemButton
            onClick={handleClientesToggle}
            sx={{
              mx: 1,
              mb: 0.5,
              borderRadius: 2,
              backgroundColor: isClientesActive ? 'rgba(30, 60, 114, 0.1)' : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(30, 60, 114, 0.05)',
              },
              '& .MuiListItemIcon-root': {
                color: isClientesActive ? '#1e3c72' : '#666',
              },
              '& .MuiListItemText-primary': {
                color: isClientesActive ? '#1e3c72' : '#333',
                fontWeight: isClientesActive ? 600 : 400,
              }
            }}
          >
            <ListItemIcon><PeopleIcon /></ListItemIcon>
            <ListItemText primary="Clientes" />
            {clientesExpanded ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>

          {/* Submenu de Clientes */}
          <Collapse in={clientesExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {clientesSubmenu.map((item) => (
                <ListItemButton
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    pl: 4,
                    mx: 1,
                    mb: 0.5,
                    borderRadius: 2,
                    backgroundColor: location.pathname === item.path ? 'rgba(30, 60, 114, 0.15)' : 'transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(30, 60, 114, 0.08)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: location.pathname === item.path ? '#1e3c72' : '#888',
                      minWidth: 36,
                    },
                    '& .MuiListItemText-primary': {
                      color: location.pathname === item.path ? '#1e3c72' : '#555',
                      fontWeight: location.pathname === item.path ? 600 : 400,
                      fontSize: '0.9rem'
                    }
                  }}
                >
                  <ListItemIcon sx={{ fontSize: 20 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text}
                    secondary={
                      <Box component="span" sx={{ fontSize: '0.75rem', color: '#999' }}>
                        {item.description}
                      </Box>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          </Collapse>

          {/* Resto de items del menú */}
          {mainMenuItems.map((item) => (
            <ListItemButton
              key={item.text}
              onClick={() => handleNavigation(item.path)}
              sx={{
                mx: 1,
                mb: 0.5,
                borderRadius: 2,
                backgroundColor: location.pathname === item.path ? 'rgba(30, 60, 114, 0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(30, 60, 114, 0.05)',
                },
                '& .MuiListItemIcon-root': {
                  color: location.pathname === item.path ? '#1e3c72' : '#666',
                },
                '& .MuiListItemText-primary': {
                  color: location.pathname === item.path ? '#1e3c72' : '#333',
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          ))}

          {/* Reportes con submenu */}
          <ListItemButton
            onClick={handleReportesToggle}
            sx={{
              mx: 1,
              mb: 0.5,
              borderRadius: 2,
              backgroundColor: isReportesActive ? 'rgba(30, 60, 114, 0.1)' : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(30, 60, 114, 0.05)',
              },
              '& .MuiListItemIcon-root': {
                color: isReportesActive ? '#1e3c72' : '#666',
              },
              '& .MuiListItemText-primary': {
                color: isReportesActive ? '#1e3c72' : '#333',
                fontWeight: isReportesActive ? 600 : 400,
              }
            }}
          >
            <ListItemIcon><ReportIcon /></ListItemIcon>
            <ListItemText primary="Reportes" />
            {reportesExpanded ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>

          {/* Submenu de Reportes */}
          <Collapse in={reportesExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {reportesSubmenu.map((item) => (
                <ListItemButton
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    pl: 4,
                    mx: 1,
                    mb: 0.5,
                    borderRadius: 2,
                    backgroundColor: location.pathname === item.path ? 'rgba(30, 60, 114, 0.15)' : 'transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(30, 60, 114, 0.08)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: location.pathname === item.path ? '#1e3c72' : '#888',
                      minWidth: 36,
                    },
                    '& .MuiListItemText-primary': {
                      color: location.pathname === item.path ? '#1e3c72' : '#555',
                      fontWeight: location.pathname === item.path ? 600 : 400,
                      fontSize: '0.9rem'
                    }
                  }}
                >
                  <ListItemIcon sx={{ fontSize: 20 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text}
                    secondary={
                      <Box component="span" sx={{ fontSize: '0.75rem', color: '#999' }}>
                        {item.description}
                      </Box>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          </Collapse>
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ px: 2, py: 1 }}>
          <Box
            sx={{
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
              color: 'white',
              p: 2,
              borderRadius: 2,
              textAlign: 'center'
            }}
          >
            <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
             Préstamos Tu diario v1.0
            </Box>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;