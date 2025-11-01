import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { TextField, Button, Box, Typography, Tooltip, IconButton } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { toast } from 'react-toastify';

const Login = ({ setToken }) => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isRegister, setIsRegister] = React.useState(false);

  const onSubmit = (data) => {
    const url = isRegister ? '/register' : '/login';
    axios.post(`http://localhost:5000${url}`, data)
      .then(res => {
        if (!isRegister) {
          localStorage.setItem('token', res.data.token);
          setToken(res.data.token);
          toast.success('Logged in!');
        } else {
          toast.success('Registered! Now login.');
          setIsRegister(false);
        }
      })
      .catch(() => toast.error('Error'));
  };

  return (
    <Box sx={{ maxWidth: 300, mx: 'auto', mt: 5 }}>
      <Typography variant="h5">{isRegister ? 'Register' : 'Login'}</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          {...register('username', { required: true })}
          label="Username"
          placeholder="e.g., yourname"
          fullWidth
          margin="normal"
          error={!!errors.username}
          helperText={errors.username ? 'Username is required' : 'Your unique username'}
          InputProps={{
            endAdornment: (
              <Tooltip title="Enter a unique username for your account">
                <IconButton><InfoIcon fontSize="small" /></IconButton>
              </Tooltip>
            ),
          }}
        />
        <TextField
          {...register('password', { required: true })}
          label="Password"
          type="password"
          placeholder="e.g., strongpassword123"
          fullWidth
          margin="normal"
          error={!!errors.password}
          helperText={errors.password ? 'Password is required' : 'At least 6 characters'}
          InputProps={{
            endAdornment: (
              <Tooltip title="Enter a secure password">
                <IconButton><InfoIcon fontSize="small" /></IconButton>
              </Tooltip>
            ),
          }}
        />
        <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
          {isRegister ? 'Register' : 'Login'}
        </Button>
      </form>
      <Button onClick={() => setIsRegister(!isRegister)} sx={{ mt: 1 }}>
        {isRegister ? 'Already have an account? Login' : 'No account? Register'}
      </Button>
    </Box>
  );
};

export default Login;