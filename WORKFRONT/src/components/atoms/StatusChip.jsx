import React from 'react';
import { Chip } from '@mui/material';

const StatusChip = ({ status, label, size = 'small' }) => {
  const getColorByStatus = (status) => {
    const colors = {
      pendiente: 'warning',
      pagado: 'success',
      vencido: 'error',
      moroso: 'error',
      activo: 'success',
      renovado: 'info',
      cancelado: 'default'
    };
    return colors[status] || 'default';
  };

  return (
    <Chip
      label={label || status}
      color={getColorByStatus(status)}
      size={size}
      variant="filled"
    />
  );
};

export default StatusChip;