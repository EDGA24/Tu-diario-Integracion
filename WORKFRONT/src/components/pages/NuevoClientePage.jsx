import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Snackbar } from '@mui/material';
import DashboardLayout from '../organisms/DashboardLayout';
import ClienteForm from '../molecules/ClienteForm';
import { clienteService } from '../../api/clienteService';
import {trabajadorService} from "../../api/trabajadorService"

const NuevoClientePage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [trabajadores, setTrabajadores] = useState([]);
  const [loadingTrabajadores, setLoadingTrabajadores] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrabajadores();
  }, []);

  const fetchTrabajadores = async () => {
    setLoadingTrabajadores(true);
    try {
      const data = await trabajadorService.getTrabajadores();
      setTrabajadores(data);
      console.log('✅ Trabajadores cargados:', data.length);
    } catch (error) {
      console.error('❌ Error al cargar trabajadores:', error);
      // No mostramos error, simplemente no habrá trabajadores para asignar
      setTrabajadores([]);
    } finally {
      setLoadingTrabajadores(false);
    }
  };

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('📤 Enviando datos del cliente:', {
        cliente: formData.cliente,
        aval: formData.aval
      });

      const nuevoCliente = await clienteService.createCliente(formData);

      console.log('✅ Cliente creado exitosamente:', nuevoCliente);

      setSuccess(`Cliente "${nuevoCliente.nombre}" registrado exitosamente`);

      // Redirigir después de mostrar éxito
      setTimeout(() => {
        navigate('/clientes');
      }, 2000);

    } catch (error) {
      console.error('❌ Error al crear cliente:', error);
      setError(error.message || 'Error al crear el cliente');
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
      <ClienteForm
        onSubmit={handleSubmit}
        loading={loading || loadingTrabajadores}
        error={error}
        trabajadores={trabajadores}
      />
      
      {/* Snackbar para éxito */}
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

      {/* Snackbar para errores */}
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

export default NuevoClientePage;