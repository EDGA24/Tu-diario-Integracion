import React from 'react';
import { FormControlLabel, Checkbox as MuiCheckbox } from '@mui/material';

const Checkbox = ({ 
  label, 
  checked, 
  onChange, 
  ...props 
}) => {
  return (
    <FormControlLabel
      control={
        <MuiCheckbox
          checked={checked}
          onChange={onChange}
          color="primary"
          size="small"
          {...props}
        />
      }
      label={label}
      sx={{
        '& .MuiFormControlLabel-label': {
          fontSize: '14px',
        }
      }}
    />
  );
};

export default Checkbox;