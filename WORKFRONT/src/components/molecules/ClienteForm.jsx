import React, { useState, useEffect } from 'react';
import { Grid, Typography, Alert, Divider } from '@mui/material';
import Input from '../atoms/Input';
import Select from '../atoms/Select';
import Button from '../atoms/Button';
import Card from '../atoms/Card';

const ClienteForm = ({ onSubmit, loading, error, trabajadores = [] }) => {
  const [formData, setFormData] = useState({
    cliente: {
      nombre: '',
      direccion: '',
      telefono: '',
      trabajadorAsignado: '',
      ubicacion: ''
    },
    aval: {
      nombre: '',
      direccion: '',
      telefono: '',
      tipo: 'personal'
    }
  });

  // Estados para errores de validación
  const [validationErrors, setValidationErrors] = useState({
    clienteTelefono: '',
    avalTelefono: ''
  });

  // Función para validar y formatear teléfono
  const validatePhone = (value) => {
    // Permitir solo números
    const numbersOnly = value.replace(/\D/g, '');
    
    // Limitar a 10 dígitos
    const limitedNumbers = numbersOnly.slice(0, 10);
    
    return limitedNumbers;
  };

  // Función para validar teléfono completo
  const isPhoneValid = (phone) => {
    return phone.length === 10;
  };

  const handleClienteChange = (field) => (event) => {
    let value = event.target.value;
    
    // Validación especial para teléfono
    if (field === 'telefono') {
      value = validatePhone(value);
      
      // Actualizar errores de validación
      setValidationErrors(prev => ({
        ...prev,
        clienteTelefono: value.length > 0 && value.length < 10 ? 
          `Teléfono debe tener 10 dígitos (tiene ${value.length})` : ''
      }));
    }

    setFormData({
      ...formData,
      cliente: {
        ...formData.cliente,
        [field]: value
      }
    });
  };

  const handleAvalChange = (field) => (event) => {
    let value = event.target.value;
    
    // Validación especial para teléfono del aval
    if (field === 'telefono') {
      value = validatePhone(value);
      
      // Actualizar errores de validación
      setValidationErrors(prev => ({
        ...prev,
        avalTelefono: value.length > 0 && value.length < 10 ? 
          `Teléfono debe tener 10 dígitos (tiene ${value.length})` : ''
      }));
    }

    setFormData({
      ...formData,
      aval: {
        ...formData.aval,
        [field]: value
      }
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Validar teléfonos antes de enviar
    const clientePhoneValid = isPhoneValid(formData.cliente.telefono);
    const avalPhoneValid = isPhoneValid(formData.aval.telefono);
    
    if (!clientePhoneValid || !avalPhoneValid) {
      setValidationErrors({
        clienteTelefono: !clientePhoneValid ? 'El teléfono del cliente debe tener exactamente 10 dígitos' : '',
        avalTelefono: !avalPhoneValid ? 'El teléfono del aval debe tener exactamente 10 dígitos' : ''
      });
      return;
    }
    
    onSubmit(formData);
  };

  const trabajadoresOptions = trabajadores.map(t => ({
    value: t._id,
    label: t.nombreCompleto
  }));

  const isFormValid = () => {
    const { cliente, aval } = formData;
    return cliente.nombre && cliente.telefono && cliente.direccion &&
           aval.nombre && aval.telefono && aval.direccion &&
           isPhoneValid(cliente.telefono) && isPhoneValid(aval.telefono) &&
           !validationErrors.clienteTelefono && !validationErrors.avalTelefono;
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: '#1e3c72' }}>
           Registrar Nuevo Cliente
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* SECCIÓN DEL CLIENTE */}
        <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
           Información del Cliente
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Input
              label="Nombre Completo"
              placeholder="Nombre completo del cliente"
              value={formData.cliente.nombre}
              onChange={handleClienteChange('nombre')}
              required
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Input
              label="Teléfono"
              placeholder="10 dígitos sin espacios"
              value={formData.cliente.telefono}
              onChange={handleClienteChange('telefono')}
              required
              inputProps={{
                maxLength: 10,
                pattern: '[0-9]*',
                inputMode: 'numeric'
              }}
              helperText={
                validationErrors.clienteTelefono || 
                `${formData.cliente.telefono.length}/10 dígitos`
              }
              error={!!validationErrors.clienteTelefono}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Input
              label="Dirección"
              placeholder="Dirección completa del cliente"
              value={formData.cliente.direccion}
              onChange={handleClienteChange('direccion')}
              required
              multiline
              rows={2}
            />
          </Grid>
                        <Grid item xs={12}>
                <Input
                  label="Ubicación 3 palabras"
                  placeholder="Pega aquí el link de ubicación de Google Maps u otra fuente"
                  value={formData.cliente.ubicacion}
                  onChange={handleClienteChange('ubicacion')}
                  helperText="Ejemplo: https://maps.google.com/..."
                />
              </Grid>
          
          <Grid item xs={12}>
            <Select
      
              value={formData.cliente.trabajadorAsignado}
              onChange={handleClienteChange('trabajadorAsignado')}
              options={trabajadoresOptions}
              placeholder="Seleccionar trabajador"
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* SECCIÓN DEL AVAL */}
        <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
           Información del Aval
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          El aval es la persona que garantiza el préstamo del cliente
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Input
              label="Nombre Completo del Aval"
              placeholder="Nombre completo del aval"
              value={formData.aval.nombre}
              onChange={handleAvalChange('nombre')}
              required
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Input
              label="Teléfono del Aval"
              placeholder="10 dígitos sin espacios"
              value={formData.aval.telefono}
              onChange={handleAvalChange('telefono')}
              required
              inputProps={{
                maxLength: 10,
                pattern: '[0-9]*',
                inputMode: 'numeric'
              }}
              helperText={
                validationErrors.avalTelefono || 
                `${formData.aval.telefono.length}/10 dígitos`
              }
              error={!!validationErrors.avalTelefono}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Input
              label="Dirección del Aval"
              placeholder="Dirección completa del aval"
              value={formData.aval.direccion}
              onChange={handleAvalChange('direccion')}
              required
              multiline
              rows={2}
            />
          </Grid>
        </Grid>

        {/* BOTONES */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Button
              type="submit"
              loading={loading}
              disabled={!isFormValid()}
              sx={{ 
                background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                width: '100%'
              }}
            >
              {loading ? 'Registrando...' : 'Registrar Cliente'}
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Button
              variant="outlined"
              onClick={() => window.history.back()}
              sx={{ width: '100%' }}
            >
              Cancelar
            </Button>
          </Grid>
        </Grid>
      </form>
    </Card>
  );
};

export default ClienteForm;