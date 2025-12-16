import {
  ArrowDownward,
  ArrowUpward,
  PersonAdd,
  AssignmentReturn,
  Settings,
  AttachMoney
} from '@mui/icons-material';
import { Avatar } from '@mui/material';

export const MovementIcon = ({ type, size = 'small' }) => {
  const getIconConfig = (type) => {
    const configs = {
      'ingreso': { 
        icon: ArrowDownward, 
        color: '#4caf50',
        bgcolor: '#e8f5e8'
      },
      'egreso': { 
        icon: ArrowUpward, 
        color: '#f44336',
        bgcolor: '#ffebee'
      },
      'asignacion': { 
        icon: PersonAdd, 
        color: '#ff9800',
        bgcolor: '#fff3e0'
      },
      'devolucion': { 
        icon: AssignmentReturn, 
        color: '#2196f3',
        bgcolor: '#e3f2fd'
      },
      'ajuste': { 
        icon: Settings, 
        color: '#9e9e9e',
        bgcolor: '#f5f5f5'
      }
    };
    return configs[type] || { 
      icon: AttachMoney, 
      color: '#9e9e9e',
      bgcolor: '#f5f5f5'
    };
  };

  const config = getIconConfig(type);
  const IconComponent = config.icon;

  return (
    <Avatar
      sx={{
        width: size === 'small' ? 32 : 40,
        height: size === 'small' ? 32 : 40,
        bgcolor: config.bgcolor,
        color: config.color,
      }}
    >
      <IconComponent fontSize="small" />
    </Avatar>
  );
};