import React from 'react';
import { Paper } from '@mui/material';

const Card = ({ 
  children, 
  elevation = 2, 
  sx = {},
  ...props 
}) => {
  return (
    <Paper
      elevation={elevation}
      sx={{
        padding: 3,
        borderRadius: 2,
        background: 'white',
        border: '1px solid #e0e0e0',
        ...sx
      }}
      {...props}
    >
      {children}
    </Paper>
  );
};

export default Card;