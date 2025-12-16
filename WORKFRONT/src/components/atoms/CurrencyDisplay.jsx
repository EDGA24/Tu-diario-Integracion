import { Typography } from '@mui/material';

export const CurrencyDisplay = ({ 
  amount, 
  variant = 'body1', 
  color = 'textPrimary',
  prefix = '$',
  ...props 
}) => {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(value || 0);
  };

  return (
    <Typography
      variant={variant}
      color={color}
      component="span"
      {...props}
    >
      {formatCurrency(amount)}
    </Typography>
  );
};