import React from 'react';
import { Paper, Typography, Box } from '@mui/material';

const StatsCard = ({ 
  title, 
  value, 
  icon, 
  color = '#1976d2', 
  subtitle,
  onClick 
}) => {
  const cardProps = {
    sx: {
      p: 3,
      textAlign: 'center',
      height: '100%',
      background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
      border: `1px solid ${color}30`,
      transition: 'all 0.3s ease',
      cursor: onClick ? 'pointer' : 'default',
      '&:hover': onClick ? {
        transform: 'translateY(-2px)',
        boxShadow: `0 8px 25px ${color}40`,
        border: `1px solid ${color}60`,
      } : {}
    },
    ...(onClick && { onClick })
  };

  return (
    <Paper {...cardProps}>
      <Box sx={{ color: color, mb: 2 }}>
        {icon}
      </Box>
      
      <Typography 
        variant="h4" 
        sx={{ 
          fontWeight: 700, 
          color: color,
          mb: 1 
        }}
      >
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Typography>
      
      <Typography 
        variant="h6" 
        sx={{ 
          fontWeight: 600, 
          color: 'text.primary',
          mb: subtitle ? 1 : 0 
        }}
      >
        {title}
      </Typography>
      
      {subtitle && (
        <Typography 
          variant="body2" 
          sx={{ 
            color: 'text.secondary',
            fontSize: '0.875rem'
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Paper>
  );
};

export default StatsCard;