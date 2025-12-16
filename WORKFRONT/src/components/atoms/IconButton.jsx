import React from 'react';
import { IconButton as MuiIconButton, Tooltip } from '@mui/material';

const IconButton = ({ 
  children, 
  onClick, 
  tooltip = '',
  color = 'primary',
  size = 'medium',
  ...props 
}) => {
  const button = (
    <MuiIconButton
      onClick={onClick}
      color={color}
      size={size}
      sx={{
        borderRadius: 2,
        '&:hover': {
          backgroundColor: 'rgba(30, 60, 114, 0.1)',
        }
      }}
      {...props}
    >
      {children}
    </MuiIconButton>
  );

  return tooltip ? (
    <Tooltip title={tooltip}>
      {button}
    </Tooltip>
  ) : button;
};

export default IconButton;