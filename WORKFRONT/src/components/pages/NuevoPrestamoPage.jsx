import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Snackbar, Typography, LinearProgress } from '@mui/material';
import DashboardLayout from '../organisms/DashboardLayout';
import PrestamoForm from '../molecules/PrestamoForm';
import { prestamoService } from '../../api/prestamoService';
import { clienteService } from '../../api/clienteService';
import { cajaService } from '../../api/cajaService'; 

const NuevoPrestamoPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientes, setClientes] = useState([]);
  // Nuevos estados para caja
  const [asignacionActiva, setAsignacionActiva] = useState(null);
  const [fondosDisponibles, setFondosDisponibles] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchClientes();
    verificarCaja(); // Nueva función para verificar caja
  }, []);

  const fetchClientes = async () => {
    try {
      const data = await clienteService.getClientes();
      // Filtrar solo clientes activos
      const clientesActivos = data.filter(cliente => cliente.status === 'activo');
      setClientes(clientesActivos);
    } catch (error) {
      console.error('Error fetching clientes:', error);
      setError('Error al cargar la lista de clientes');
    }
  };

  // Nueva función para verificar caja activa
  const verificarCaja = async () => {
    try {
      // Obtener el usuario actual
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.trabajadorId) {
        // Si es trabajador, verificar su asignación
        const asignaciones = await cajaService.getAsignacionesPorTrabajador(
          user.trabajadorId, 
          'pendiente'
        );
        if (asignaciones.asignaciones && asignaciones.asignaciones.length > 0) {
          const asignacion = asignaciones.asignaciones[0];
          setAsignacionActiva(asignacion);
          setFondosDisponibles(asignacion.montoAsignado - asignacion.montoUtilizado);
        }
      }
    } catch (error) {
      console.log('No hay caja activa:', error);
    }
  };

  // Función handleSubmit modificada
  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validar fondos si hay caja activa
      if (asignacionActiva && parseFloat(formData.monto) > fondosDisponibles) {
        setError(`Fondos insuficientes. Disponible: ${cajaService.formatearMoneda(fondosDisponibles)}`);
        setLoading(false);
        return;
      }

      console.log(' Enviando datos del préstamo:', formData);
      
    
      const prestamoData = {
        clienteId: formData.clienteId,
        monto: parseFloat(formData.monto),
        tipoPrestamo: formData.tipoPrestamo,
        plazo: parseInt(formData.plazo),
        trabajadorId: formData.trabajadorId,
      };

      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (asignacionActiva && user.trabajadorId) {
        prestamoData.trabajadorId = user.trabajadorId;
      }

      // Crear el préstamo
      const response = await prestamoService.createPrestamo(prestamoData);
      
      console.log('✅ Respuesta completa:', response);
      console.log('✅ Préstamo creado:', response.prestamo);
      
      
      const prestamo = response.prestamo;
      const numeroContrato = prestamo?.numeroContrato || 'Sin número';
      const tipoPrestamo = prestamo?.tipoPrestamo || '';
      
      // Mostrar información de caja si aplica
      if (response.caja?.usoCaja) {
        setSuccess(
          `Préstamo ${tipoPrestamo} ${numeroContrato} creado exitosamente. ` +
          `${response.pagosCreados} pagos programados. ` +
          `Fondos restantes: ${cajaService.formatearMoneda(response.caja.disponibleRestante)}`
        );
        // Actualizar fondos disponibles localmente
        setFondosDisponibles(response.caja.disponibleRestante);
      } else {
        setSuccess(
          `Préstamo ${tipoPrestamo} ${numeroContrato} creado exitosamente. ` +
          `${response.pagosCreados} pagos programados.`
        );
      }
      
      setTimeout(() => {
        navigate('/prestamos');
      }, 2000);
      
    } catch (error) {
      console.error('❌ Error al crear préstamo:', error);
      setError(error.message || 'Error al crear el préstamo');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSuccess('');
    setError('');
  };

  return (
    <DashboardLayout>
      {/* Componente visual de información de caja */}
      {asignacionActiva && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="subtitle2">
            Fondos Disponibles de Caja: {cajaService.formatearMoneda(fondosDisponibles)}
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={(fondosDisponibles / asignacionActiva.montoAsignado) * 100} 
            sx={{ mt: 1 }} 
          />
        </Alert>
      )}

      <PrestamoForm
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
        clientes={clientes}
      />
      
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
};

export default NuevoPrestamoPage;