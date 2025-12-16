import React from 'react';
import { TextField, InputAdornment } from '@mui/material';

const NumberInput = ({ 
  label, 
  value, 
  onChange, 
  prefix = '',
  suffix = '',
  min = 0,
  max,
  error = false,
  helperText = '',
  placeholder = '',
  fullWidth = true,
  step = 1,
  ...props 
}) => {
  const handleChange = (event) => {
    const inputValue = event.target.value;
    
    // Permitir campo vacío para que se pueda borrar
    if (inputValue === '') {
      onChange({ target: { value: '' } });
      return;
    }

    // Permitir números decimales y enteros
    const numberPattern = /^\d*\.?\d*$/;
    if (!numberPattern.test(inputValue)) {
      return; // No permitir caracteres no numéricos
    }

    const numericValue = parseFloat(inputValue);
    
    // Solo validar rango si el valor está completo (no mientras se escribe)
    if (!isNaN(numericValue)) {
      if (max && numericValue > max) {
        return; // No permitir valores mayores al máximo
      }
      if (numericValue < 0) {
        return; // No permitir valores negativos
      }
    }
    
    // Pasar el valor tal como está (string) para permitir escritura incremental
    onChange({ target: { value: inputValue } });
  };

  const handleBlur = (event) => {
    const inputValue = event.target.value;
    
    if (inputValue === '') return;
    
    const numericValue = parseFloat(inputValue);
    
    // Validar mínimo al perder el foco
    if (!isNaN(numericValue) && numericValue < min) {
      onChange({ target: { value: min.toString() } });
    }
  };

  const handleFocus = (event) => {
    // Seleccionar todo el texto al hacer focus
    setTimeout(() => {
      event.target.select();
    }, 0);
  };

  return (
    <TextField
      label={label}
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={handleFocus}
      placeholder={placeholder}
      error={error}
      helperText={helperText}
      fullWidth={fullWidth}
      variant="outlined"
      inputProps={{ 
        inputMode: 'decimal',
        pattern: '[0-9]*',
        min,
        max,
        step
      }}
      InputProps={{
        startAdornment: prefix ? <InputAdornment position="start">{prefix}</InputAdornment> : null,
        endAdornment: suffix ? <InputAdornment position="end">{suffix}</InputAdornment> : null,
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: '8px',
        },
        '& input': {
          textAlign: 'left',
        }
      }}
      {...props}
    />
  );
};

export default NumberInput;