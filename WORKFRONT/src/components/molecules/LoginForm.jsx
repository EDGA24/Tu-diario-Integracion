import React, { useState } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import Input from '../atoms/Input';
import Button from '../atoms/Button';


const LoginForm = ({ onSubmit, loading, error }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    remember: false
  });

  const handleChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    });
  };

 

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData);
  };

  return (
    <Box 
      component="form" 
      onSubmit={handleSubmit} 
      sx={{ 
        width: '100%',
        position: 'relative',
       
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #1a237e 0%, #283593 50%, )',
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px'
        }
      }}
    >
      {/* Título con diseño moderno */}
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(135deg, #1a237e 0%, #3f51b5 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1,
            fontSize: { xs: '1.75rem', md: '2.125rem' },
            letterSpacing: '-0.025em'
          }}
        >
          Bienvenido de vuelta
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: '#64748b',
            fontWeight: 400,
            fontSize: '1rem'
          }}
        >
          Inicia sesión para continuar
        </Typography>
      </Box>

      {/* Alerta de error mejorada */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 4,
            borderRadius: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            '& .MuiAlert-icon': {
              color: '#dc2626'
            },
            '& .MuiAlert-message': {
              fontWeight: 500
            }
          }}
        >
          {error}
        </Alert>
      )}

      {/* Campo Username con mejor diseño */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="body2" 
          sx={{ 
            mb: 2, 
            fontWeight: 600,
            color: '#374151',
            fontSize: '14px',
            letterSpacing: '0.025em'
          }}
        >
          Nombre de Usuario
        </Typography>
        <Input
          placeholder="Ingrese su nombre de usuario"
          value={formData.username}
          onChange={handleChange('username')}
          required
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: '#fafbfc',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '& fieldset': {
                borderColor: '#e2e8f0',
                borderWidth: '2px'
              },
          
              '&.Mui-focused fieldset': {
                borderColor: '#1a237e',
                borderWidth: '2px'
              },
              '&.Mui-focused': {
                backgroundColor: '#fafbfc',
                boxShadow: '0 0 0 4px rgba(26, 35, 126, 0.1)'
              }
            },
            '& .MuiOutlinedInput-input': {
              padding: '14px 16px',
              fontSize: '16px',
              '&::placeholder': {
                color: '#9ca3af',
                opacity: 1
              }
            }
          }}
        />
      </Box>

      {/* Campo Password con mejor diseño */}
      <Box sx={{ mb: 5 }}>
        <Typography 
          variant="body2" 
          sx={{ 
            mb: 2, 
            fontWeight: 600,
            color: '#374151',
            fontSize: '14px',
            letterSpacing: '0.025em'
          }}
        >
          Contraseña
        </Typography>
        <Input
          type="password"
          placeholder="Ingrese su contraseña"
          value={formData.password}
          onChange={handleChange('password')}
          required
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: '#fafbfc',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '& fieldset': {
                borderColor: '#e2e8f0',
                borderWidth: '2px'
              },
              '&.Mui-focused fieldset': {
                borderColor: '#1a237e',
                borderWidth: '2px'
              },
              '&.Mui-focused': {
                backgroundColor: '#fafbfc',
                boxShadow: '0 0 0 4px rgba(26, 35, 126, 0.1)'
              }
            },
            '& .MuiOutlinedInput-input': {
              padding: '14px 16px',
              fontSize: '16px',
              '&::placeholder': {
                color: '#9ca3af',
                opacity: 1
              }
            }
          }}
        />
      </Box>

      {/* Botón con diseño premium */}
      <Button
        type="submit"
        loading={loading}
        sx={{ 
          mb: 4,
          width: '100%',
          height: '48px',
          borderRadius: '12px',
          backgroundColor: '#1a237e',
          background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
          fontSize: '16px',
          fontWeight: 600,
          letterSpacing: '0.5px',
          textTransform: 'none',
          boxShadow: '0 4px 15px rgba(26, 35, 126, 0.3)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(26, 35, 126, 0.4)'
          },
          '&:active': {
            transform: 'translateY(0px)'
          },
          '&.Mui-disabled': {
            background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
            boxShadow: 'none',
            transform: 'none'
          }
        }}
      >
        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
      </Button>

      {/* Enlace de registro con mejor diseño */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography 
          variant="body2" 
          sx={{ 
            color: '#64748b',
            fontSize: '14px'
          }}
        >
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginForm;