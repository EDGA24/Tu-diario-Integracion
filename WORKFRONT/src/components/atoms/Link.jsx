import React from 'react';
import { Link as MuiLink } from '@mui/material';

const Link = ({ 
  children, 
  href, 
  onClick, 
  color = 'primary',
  underline = 'hover',
  ...props 
}) => {
  return (
    <MuiLink
      href={href}
      onClick={onClick}
      color={color}
      underline={underline}
      sx={{
        cursor: 'pointer',
        fontSize: '14px',
      }}
      {...props}
    >
      {children}
    </MuiLink>
  );
};

export default Link;