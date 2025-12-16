import React, { useState } from 'react';
import { Grid, Typography, Alert, Divider, Box } from '@mui/material';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import Card from '../atoms/Card';

const TrabajadorForm = ({ 
  onSubmit, 
  loading, 
  error, 
  initialData = null,
  isEdit = false 
}) => {
  const [formData, setFormData] = useState({
    nombreCompleto: initialData?.nombreCompleto || '',
    direccion: initialData?.direccion || '',
    telefono: initialData?.telefono || '',
    zonaAsignada: initialData?.zonaAsignada || '',
    referencias: initialData?.referencias || [
      { nombre: '', telefono: '', relacion: '' }
    ]
  });

  // ✅ NUEVO: Estados para validaciones
  const [validationErrors, setValidationErrors] = useState({
    nombreCompleto: '',
    telefono: '',
    direccion: '',
    referencias: []
  });

  const [touched, setTouched] = useState({
    nombreCompleto: false,
    telefono: false,
    direccion: false,
    referencias: []
  });

  // ✅ NUEVO: Función para validar teléfono
  const validatePhone = (value) => {
    const numbersOnly = value.replace(/\D/g, ''); // Solo números
    const limitedNumbers = numbersOnly.slice(0, 10); // Máximo 10 dígitos
    return limitedNumbers;
  };

  // ✅ NUEVO: Verificar si el teléfono es válido
  const isPhoneValid = (phone) => {
    return phone.length === 10;
  };

  // ✅ NUEVO: Validar nombre completo
  const isNameValid = (name) => {
    const words = name.trim().split(' ').filter(word => word.length > 0);
    return words.length >= 2 && name.trim().length >= 3;
  };

  // ✅ NUEVO: Validar dirección
  const isAddressValid = (address) => {
    return address.trim().length >= 5;
  };

  // ✅ NUEVO: Validar un campo específico
  const validateField = (field, value, index = null) => {
    let error = '';

    switch (field) {
      case 'nombreCompleto':
        if (!value.trim()) {
          error = 'El nombre completo es obligatorio';
        } else if (!isNameValid(value)) {
          error = 'Ingresa nombre y apellido (mínimo 2 palabras)';
        }
        break;

      case 'telefono':
        if (!value) {
          error = 'El teléfono es obligatorio';
        } else if (value.length < 10) {
          error = `Debe tener 10 dígitos (tiene ${value.length})`;
        }
        break;

      case 'direccion':
        if (!value.trim()) {
          error = 'La dirección es obligatoria';
        } else if (!isAddressValid(value)) {
          error = 'La dirección debe tener al menos 5 caracteres';
        }
        break;

      case 'referenciaPhone':
        if (value && value.length > 0 && value.length < 10) {
          error = `Debe tener 10 dígitos (tiene ${value.length})`;
        }
        break;
    }

    // Actualizar errores
    if (field === 'referenciaPhone' && index !== null) {
      const newReferenciaErrors = [...(validationErrors.referencias || [])];
      newReferenciaErrors[index] = error;
      setValidationErrors(prev => ({
        ...prev,
        referencias: newReferenciaErrors
      }));
    } else {
      setValidationErrors(prev => ({
        ...prev,
        [field]: error
      }));
    }

    return error === '';
  };

  // ✅ MODIFICADO: Manejar cambios con validación
  const handleChange = (field) => (event) => {
    let value = event.target.value;
    
    // ✅ NUEVO: Validación especial para teléfono
    if (field === 'telefono') {
      value = validatePhone(value);
    }

    setFormData({
      ...formData,
      [field]: value
    });

    // Validar en tiempo real si ya fue tocado
    if (touched[field]) {
      validateField(field, value);
    }
  };

  // ✅ NUEVO: Manejar blur (cuando sale del campo)
  const handleBlur = (field) => {
    setTouched(prev => ({
      ...prev,
      [field]: true
    }));
    validateField(field, formData[field]);
  };

  // ✅ MODIFICADO: Manejar cambios en referencias con validación
  const handleReferenciaChange = (index, field) => (event) => {
    let value = event.target.value;
    
    // ✅ NUEVO: Validación especial para teléfono de referencia
    if (field === 'telefono') {
      value = validatePhone(value);
    }

    const nuevasReferencias = [...formData.referencias];
    nuevasReferencias[index] = {
      ...nuevasReferencias[index],
      [field]: value
    };
    
    setFormData({
      ...formData,
      referencias: nuevasReferencias
    });

    // Validar teléfono de referencia si ya fue tocado
    const referenciasTouched = touched.referencias || [];
    if (referenciasTouched[index] && field === 'telefono') {
      validateField('referenciaPhone', value, index);
    }
  };

  // ✅ NUEVO: Manejar blur en referencias
  const handleReferenciaBlur = (index, field) => {
    const referenciasTouched = [...(touched.referencias || [])];
    referenciasTouched[index] = true;
    
    setTouched(prev => ({
      ...prev,
      referencias: referenciasTouched
    }));

    if (field === 'telefono') {
      validateField('referenciaPhone', formData.referencias[index].telefono, index);
    }
  };

  const agregarReferencia = () => {
    setFormData({
      ...formData,
      referencias: [
        ...formData.referencias,
        { nombre: '', telefono: '', relacion: '' }
      ]
    });
  };

  const eliminarReferencia = (index) => {
    if (formData.referencias.length > 1) {
      const nuevasReferencias = formData.referencias.filter((_, i) => i !== index);
      setFormData({
        ...formData,
        referencias: nuevasReferencias
      });

      // Limpiar errores de validación de referencias
      const newReferenciaErrors = validationErrors.referencias?.filter((_, i) => i !== index) || [];
      setValidationErrors(prev => ({
        ...prev,
        referencias: newReferenciaErrors
      }));
    }
  };

  // ✅ NUEVO: Validar todo el formulario antes de enviar
  const validateForm = () => {
    let isValid = true;

    // Validar campos principales
    const mainFields = ['nombreCompleto', 'telefono', 'direccion'];
    mainFields.forEach(field => {
      const fieldIsValid = validateField(field, formData[field]);
      if (!fieldIsValid) isValid = false;
    });

    // Validar teléfonos de referencias
    formData.referencias.forEach((ref, index) => {
      if (ref.telefono) {
        const phoneIsValid = validateField('referenciaPhone', ref.telefono, index);
        if (!phoneIsValid) isValid = false;
      }
    });

    // Marcar todos los campos como tocados
    setTouched({
      nombreCompleto: true,
      telefono: true,
      direccion: true,
      referencias: formData.referencias.map(() => true)
    });

    return isValid;
  };

  // ✅ MODIFICADO: Validar antes de enviar
  const handleSubmit = (event) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    onSubmit(formData);
  };

  // ✅ NUEVO: Verificar si el formulario es válido
  const isFormValid = () => {
    const hasValidMainFields = 
      formData.nombreCompleto &&
      formData.telefono &&
      formData.direccion &&
      isNameValid(formData.nombreCompleto) &&
      isPhoneValid(formData.telefono) &&
      isAddressValid(formData.direccion);

    const hasValidReferences = formData.referencias.every(ref => 
      !ref.telefono || isPhoneValid(ref.telefono)
    );

    const hasNoErrors = 
      !validationErrors.nombreCompleto &&
      !validationErrors.telefono &&
      !validationErrors.direccion &&
      !(validationErrors.referencias || []).some(error => error);

    return hasValidMainFields && hasValidReferences && hasNoErrors;
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: '#1e3c72' }}>
          {isEdit ? 'Editar Trabajador' : 'Registrar Nuevo Trabajador'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Datos del Trabajador */}
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
          Datos Personales
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Input
              label="Nombre Completo"
              placeholder="Nombre completo del trabajador"
              value={formData.nombreCompleto}
              onChange={handleChange('nombreCompleto')}
              onBlur={() => handleBlur('nombreCompleto')}
              required
              error={touched.nombreCompleto && !!validationErrors.nombreCompleto}
              helperText={
                touched.nombreCompleto && validationErrors.nombreCompleto
                  ? validationErrors.nombreCompleto
                  : 'Ingresa nombre y apellido completos'
              }
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Input
              label="Teléfono"
              placeholder="Número de teléfono"
              value={formData.telefono}
              onChange={handleChange('telefono')}
              onBlur={() => handleBlur('telefono')}
              required
              error={touched.telefono && !!validationErrors.telefono}
              helperText={
                touched.telefono && validationErrors.telefono
                  ? validationErrors.telefono
                  : `${formData.telefono.length}/10 dígitos`
              }
              inputProps={{
                maxLength: 10,
                pattern: '[0-9]*',
                inputMode: 'numeric'
              }}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Input
              label="Dirección"
              placeholder="Dirección completa"
              value={formData.direccion}
              onChange={handleChange('direccion')}
              onBlur={() => handleBlur('direccion')}
              required
              multiline
              rows={2}
              error={touched.direccion && !!validationErrors.direccion}
              helperText={
                touched.direccion && validationErrors.direccion
                  ? validationErrors.direccion
                  : 'Ingresa la dirección completa'
              }
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Input
              label="Zona Asignada"
              placeholder="Zona de trabajo (ej: Centro, Norte, Sur)"
              value={formData.zonaAsignada}
              onChange={handleChange('zonaAsignada')}
              helperText="Zona de trabajo del empleado (opcional)"
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Referencias */}
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
          Referencias Personales
        </Typography>
        
        {formData.referencias.map((referencia, index) => (
          <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle2" color="primary">
                Referencia {index + 1}
              </Typography>
              {formData.referencias.length > 1 && (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => eliminarReferencia(index)}
                  fullWidth={false}
                >
                  Eliminar
                </Button>
              )}
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Input
                  label="Nombre"
                  placeholder="Nombre de la referencia"
                  value={referencia.nombre}
                  onChange={handleReferenciaChange(index, 'nombre')}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Input
                  label="Teléfono"
                  placeholder="Teléfono"
                  value={referencia.telefono}
                  onChange={handleReferenciaChange(index, 'telefono')}
                  onBlur={() => handleReferenciaBlur(index, 'telefono')}
                  error={
                    touched.referencias?.[index] && 
                    !!(validationErrors.referencias?.[index])
                  }
                  helperText={
                    touched.referencias?.[index] && validationErrors.referencias?.[index]
                      ? validationErrors.referencias[index]
                      : referencia.telefono 
                        ? `${referencia.telefono.length}/10 dígitos`
                        : 'Teléfono de la referencia (opcional)'
                  }
                  inputProps={{
                    maxLength: 10,
                    pattern: '[0-9]*',
                    inputMode: 'numeric'
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Input
                  label="Relación"
                  placeholder="Relación (familiar, amigo, etc.)"
                  value={referencia.relacion}
                  onChange={handleReferenciaChange(index, 'relacion')}
                />
              </Grid>
            </Grid>
          </Box>
        ))}

        <Button
          variant="outlined"
          onClick={agregarReferencia}
          sx={{ mb: 4 }}
          fullWidth={false}
        >
          Agregar Referencia
        </Button>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Button
              type="submit"
              loading={loading}
              disabled={loading || !isFormValid()}
              sx={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
            >
              {isEdit ? 'Actualizar Trabajador' : 'Registrar Trabajador'}
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Button
              variant="outlined"
              onClick={() => window.history.back()}
              disabled={loading}
            >
              Cancelar
            </Button>
          </Grid>
        </Grid>
      </form>
    </Card>
  );
};

export default TrabajadorForm;