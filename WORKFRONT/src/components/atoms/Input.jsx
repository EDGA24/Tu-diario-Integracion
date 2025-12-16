import React from 'react';
import { TextField } from '@mui/material';

const Input = ({
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  required = false,
  multiline = false,
  rows,
  error = false,
  helperText,
  inputProps,
  disabled = false,
  type = 'text',
  sx = {},
  ...props
}) => {
  return (
    <TextField
      fullWidth
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      required={required}
      multiline={multiline}
      rows={rows}
      error={error}
      helperText={helperText}
      inputProps={inputProps}
      disabled={disabled}
      type={type}
      variant="outlined"
      sx={{
        '& .MuiOutlinedInput-root': {
          '&:hover fieldset': {
            borderColor: '#1e3c72',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#1e3c72',
          },
        },
        '& .MuiInputLabel-root': {
          '&.Mui-focused': {
            color: '#1e3c72',
          },
        },
        ...sx
      }}
      {...props}
    />
  );
};

export default Input;