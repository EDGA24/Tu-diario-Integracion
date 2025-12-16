import React from 'react';
import { Avatar as MuiAvatar } from '@mui/material';

const Avatar = ({ 
  src, 
  alt, 
  children,
  size = 'medium',
  sx = {},
  ...props 
}) => {
  const sizeMap = {
    small: { width: 32, height: 32 },
    medium: { width: 40, height: 40 },
    large: { width: 56, height: 56 }
  };

  return (
    <MuiAvatar
      src={src}
      alt={alt}
      sx={{
        ...sizeMap[size],
        backgroundColor: '#1e3c72',
        color: 'white',
        fontWeight: 600,
        ...sx
      }}
      {...props}
    >
      {children}
    </MuiAvatar>
  );
};

export default Avatar;