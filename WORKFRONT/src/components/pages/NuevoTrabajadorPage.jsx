import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Snackbar } from '@mui/material';
import DashboardLayout from '../organisms/DashboardLayout';
import TrabajadorForm from '../molecules/TrabajadorForm';
import { trabajadorService } from '../../api/trabajadorService';

const NuevoTrabajadorPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('📤 Enviando datos del trabajador:', formData);
      
    
      if (!formData.telefono || formData.telefono.length !== 10) {
        throw new Error('El teléfono debe tener exactamente 10 dígitos');
      }

      if (!formData.nombreCompleto || formData.nombreCompleto.trim().length < 3) {
        throw new Error('El nombre completo es obligatorio');
      }

      if (!formData.direccion || formData.direccion.trim().length < 5) {
        throw new Error('La dirección debe tener al menos 5 caracteres');
      }

      // ✅ NUEVO: Validar teléfonos de referencias si existen
      for (let i = 0; i < formData.referencias.length; i++) {
        const ref = formData.referencias[i];
        if (ref.telefono && ref.telefono.length !== 10) {
          throw new Error(`El teléfono de la referencia ${i + 1} debe tener exactamente 10 dígitos`);
        }
      }

      // ✅ NUEVO: Limpiar datos antes de enviar
      const cleanedData = {
        ...formData,
        nombreCompleto: formData.nombreCompleto.trim(),
        direccion: formData.direccion.trim(),
        zonaAsignada: formData.zonaAsignada.trim(),
        referencias: formData.referencias.map(ref => ({
          nombre: ref.nombre.trim(),
          telefono: ref.telefono,
          relacion: ref.relacion.trim()
        })).filter(ref => ref.nombre || ref.telefono || ref.relacion) // Filtrar referencias vacías
      };

      const nuevoTrabajador = await trabajadorService.createTrabajador(cleanedData);
      
      console.log('✅ Trabajador creado exitosamente:', nuevoTrabajador);
      
      setSuccess(`Trabajador "${nuevoTrabajador.nombreCompleto}" registrado exitosamente`);
      
      // ✅ MEJORADO: Tiempo de espera más corto
      setTimeout(() => {
        navigate('/trabajadores');
      }, 1500);
      
    } catch (error) {
      console.error('❌ Error al crear trabajador:', error);
      
      // ✅ NUEVO: Manejo específico de errores comunes
      let errorMessage = 'Error al crear el trabajador';
      
      if (error.message?.includes('teléfono')) {
        if (error.message.includes('existe')) {
          errorMessage = 'Ya existe un trabajador registrado con ese número de teléfono';
        } else {
          errorMessage = error.message;
        }
      } else if (error.message?.includes('duplicate') || error.message?.includes('duplicado')) {
        errorMessage = 'Ya existe un trabajador con esos datos';
      } else if (error.message?.includes('validation') || error.message?.includes('validación')) {
        errorMessage = 'Por favor verifica que todos los datos sean correctos';
      } else if (error.message?.includes('referencia')) {
        errorMessage = error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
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
      <TrabajadorForm
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
      />
      
      <Snackbar
        open={!!success}
        autoHideDuration={4000}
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
        autoHideDuration={8000}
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

export default NuevoTrabajadorPage;