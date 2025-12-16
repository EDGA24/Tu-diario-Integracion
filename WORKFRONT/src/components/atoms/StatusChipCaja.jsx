import { Chip } from '@mui/material';

export const StatusChipCaja = ({ status, size = 'small' }) => {
  const getStatusConfig = (status) => {
    const configs = {
      'abierta': { 
        label: 'Abierta', 
        color: 'success',
        variant: 'filled'
      },
      'cerrada': { 
        label: 'Cerrada', 
        color: 'default',
        variant: 'outlined'
      },
      'auditoria': { 
        label: 'Auditoría', 
        color: 'warning',
        variant: 'filled'
      },
      'pendiente': { 
        label: 'Pendiente', 
        color: 'warning',
        variant: 'filled'
      },
      'parcial': { 
        label: 'Parcial', 
        color: 'info',
        variant: 'filled'
      },
      'completado': { 
        label: 'Completado', 
        color: 'success',
        variant: 'filled'
      }
    };
    return configs[status] || configs['pendiente'];
  };

  const config = getStatusConfig(status);

  return (
    <Chip
      label={config.label}
      color={config.color}
      variant={config.variant}
      size={size}
    />
  );
};
