import { Typography, Box } from '@mui/material';
import { TrendingUp, TrendingDown, TrendingFlat } from '@mui/icons-material';

export const PercentageDisplay = ({ 
  percentage, 
  showTrend = true, 
  variant = 'body2' 
}) => {
  const getPercentageColor = (value) => {
    if (value > 0) return 'success.main';
    if (value < 0) return 'error.main';
    return 'text.secondary';
  };

  const getTrendIcon = (value) => {
    if (value > 0) return <TrendingUp fontSize="small" />;
    if (value < 0) return <TrendingDown fontSize="small" />;
    return <TrendingFlat fontSize="small" />;
  };

  return (
    <Box display="flex" alignItems="center" gap={0.5}>
      {showTrend && (
        <Box color={getPercentageColor(percentage)}>
          {getTrendIcon(percentage)}
        </Box>
      )}
      <Typography 
        variant={variant} 
        color={getPercentageColor(percentage)}
        component="span"
      >
        {percentage >= 0 ? '+' : ''}{percentage}%
      </Typography>
    </Box>
  );
};