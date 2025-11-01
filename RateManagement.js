import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { TextField, Button, Box, CircularProgress, Tooltip, IconButton, Typography } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { toast } from 'react-toastify';

const RateManagement = () => {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    const token = localStorage.getItem('token');
    setLoading(true);
    axios.get('http://localhost:5000/rates', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setRates(res.data))
      .catch(() => toast.error('Error fetching rates'))
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = (data) => {
    const token = localStorage.getItem('token');
    const method = editingId ? 'put' : 'post';
    const url = editingId ? `http://localhost:5000/rates/${editingId}` : 'http://localhost:5000/rates';
    axios[method](url, data, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        toast.success('Rate saved');
        axios.get('http://localhost:5000/rates', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => setRates(res.data));
        setEditingId(null);
        reset();
      })
      .catch(() => toast.error('Error saving rate'));
  };

  const deleteRate = (id) => {
    if (window.confirm('Are you sure?')) {
      const token = localStorage.getItem('token');
      axios.delete(`http://localhost:5000/rates/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(() => {
          toast.success('Deleted');
          setRates(rates.filter(r => r.rateId !== id));
        })
        .catch(() => toast.error('Error deleting'));
    }
  };

  const columns = [
    { field: 'rateId', headerName: 'Rate ID', width: 120 },
    { field: 'serviceCategory', headerName: 'Category', width: 150 },
    { field: 'serviceName', headerName: 'Name', width: 150 },
    { field: 'clientName', headerName: 'Client', width: 150 },
    { field: 'rateType', headerName: 'Type', width: 120 },
    { field: 'standardRate', headerName: 'Standard Rate', width: 150 },
    { field: 'discountedRate', headerName: 'Discounted Rate', width: 150 },
    { field: 'effectiveStartDate', headerName: 'Start Date', width: 150 },
    { field: 'effectiveEndDate', headerName: 'End Date', width: 150 },
    { field: 'status', headerName: 'Status', width: 120 },
    { field: 'notes', headerName: 'Notes', width: 200 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <>
          <Button onClick={() => { setEditingId(params.row.rateId); reset(params.row); }}>Edit</Button>
          <Button onClick={() => deleteRate(params.row.rateId)}>Delete</Button>
        </>
      ),
    },
  ];

  if (loading) return <CircularProgress sx={{ m: 2 }} />;

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Rates Management</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>Add or edit rates below. Required fields marked with *.</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          <TextField {...register('rateId', { required: true })} label="Rate ID*" error={!!errors.rateId} helperText={errors.rateId ? 'Required' : 'Unique ID like R005'} />
          <TextField {...register('serviceCategory')} label="Category" helperText="e.g., Civil" InputProps={{
            endAdornment: <Tooltip title="Choose from Civil, Demolition, Environmental, Asbestos"><IconButton><InfoIcon fontSize="small" /></IconButton></Tooltip>,
          }} />
          <TextField {...register('serviceName')} label="Name" helperText="e.g., Excavation" />
          <TextField {...register('clientName')} label="Client" helperText="e.g., Generic" />
          <TextField {...register('rateType')} label="Type" helperText="e.g., Hourly" />
          <TextField {...register('standardRate')} label="Standard Rate" type="number" helperText="e.g., 150" />
          <TextField {...register('discountedRate')} label="Discounted Rate" type="number" helperText="e.g., 135" />
          <TextField {...register('effectiveStartDate')} label="Start Date" type="date" InputLabelProps={{ shrink: true }} />
          <TextField {...register('effectiveEndDate')} label="End Date" type="date" InputLabelProps={{ shrink: true }} />
          <TextField {...register('status')} label="Status" helperText="e.g., Active" />
          <TextField {...register('notes')} label="Notes" multiline rows={2} helperText="Additional details" />
        </Box>
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>{editingId ? 'Update' : 'Add'}</Button>
      </form>
      <DataGrid rows={rates} columns={columns} getRowId={(row) => row.rateId} pageSizeOptions={[5]} autoHeight sx={{ mt: 2 }} />
    </Box>
  );
};

export default RateManagement;