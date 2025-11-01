import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { TextField, Button, Box, CircularProgress, MenuItem, Select } from '@mui/material';
import { toast } from 'react-toastify';

const BoqBuilder = () => {
  const [boq, setBoq] = useState([]);
  const [rates, setRates] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const { register, handleSubmit, reset, watch, setValue } = useForm();

  useEffect(() => {
    const token = localStorage.getItem('token');
    setLoading(true);
    Promise.all([
      axios.get('http://localhost:5000/boq', { headers: { Authorization: `Bearer ${token}` } }),
      axios.get('http://localhost:5000/rates', { headers: { Authorization: `Bearer ${token}` } }),
      axios.get('http://localhost:5000/units', { headers: { Authorization: `Bearer ${token}` } }),
    ])
      .then(([boqRes, ratesRes, unitsRes]) => {
        setBoq(boqRes.data);
        setRates(ratesRes.data);
        setUnits(unitsRes.data);
      })
      .catch(() => toast.error('Error fetching data'))
      .finally(() => setLoading(false));
  }, []);

  const rateId = watch('rateId');
  const qty = watch('qty');
  const discountPercent = watch('discountPercent');

  useEffect(() => {
    if (rateId) {
      const selected = rates.find(r => r.rateId === rateId);
      if (selected) {
        setValue('unitRate', selected.standardRate);
        setValue('lineTotal', qty * selected.standardRate * (1 - (discountPercent / 100 || 0)));
      }
    }
  }, [rateId, qty, discountPercent, rates, setValue]);

  const onSubmit = (data) => {
    const token = localStorage.getItem('token');
    const method = editingId ? 'put' : 'post';
    const url = editingId ? `http://localhost:5000/boq/${editingId}` : 'http://localhost:5000/boq';
    axios[method](url, data, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        toast.success('Item saved');
        axios.get('http://localhost:5000/boq', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => setBoq(res.data));
        setEditingId(null);
        reset();
      })
      .catch(() => toast.error('Error saving item'));
  };

  const deleteBoq = (id) => {
    const token = localStorage.getItem('token');
    axios.delete(`http://localhost:5000/boq/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        toast.success('Deleted');
        setBoq(boq.filter(b => b.itemId !== id));
      })
      .catch(() => toast.error('Error deleting'));
  };

  const handleImport = (e) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    axios.post('http://localhost:5000/import-boq', formData, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        toast.success('Imported');
        axios.get('http://localhost:5000/boq', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => setBoq(res.data));
      })
      .catch(() => toast.error('Import error'));
  };

  const columns = [
    { field: 'itemId', headerName: 'Item ID', width: 120 },
    { field: 'level', headerName: 'Level', width: 80 },
    { field: 'parentId', headerName: 'Parent ID', width: 120 },
    { field: 'itemDescription', headerName: 'Description', width: 200 },
    { field: 'qty', headerName: 'Qty', width: 80 },
    { field: 'unit', headerName: 'Unit', width: 80 },
    { field: 'rateId', headerName: 'Rate ID', width: 120 },
    { field: 'discountPercent', headerName: 'Discount %', width: 120 },
    { field: 'unitRate', headerName: 'Unit Rate', width: 120 },
    { field: 'lineTotal', headerName: 'Line Total', width: 120 },
    { field: 'notes', headerName: 'Notes', width: 200 },
    { field: 'serviceCategory', headerName: 'Category', width: 150 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <>
          <Button onClick={() => { setEditingId(params.row.itemId); reset(params.row); }}>Edit</Button>
          <Button onClick={() => deleteBoq(params.row.itemId)}>Delete</Button>
        </>
      ),
    },
  ];

  if (loading) return <CircularProgress />;

  return (
    <Box sx={{ p: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField {...register('itemId')} label="Item ID" />
        <TextField {...register('level')} label="Level" type="number" />
        <TextField {...register('parentId')} label="Parent ID" />
        <TextField {...register('itemDescription')} label="Description" />
        <TextField {...register('qty')} label="Qty" type="number" />
        <Select {...register('unit')}>
          {units.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
        </Select>
        <Select {...register('rateId')}>
          {rates.map(r => <MenuItem key={r.rateId} value={r.rateId}>{r.rateId} - {r.serviceName}</MenuItem>)}
        </Select>
        <TextField {...register('discountPercent')} label="Discount %" type="number" />
        <TextField {...register('unitRate')} label="Unit Rate" disabled />
        <TextField {...register('lineTotal')} label="Line Total" disabled />
        <TextField {...register('notes')} label="Notes" />
        <TextField {...register('serviceCategory')} label="Category" />
        <Button type="submit" variant="contained">{editingId ? 'Update' : 'Add'}</Button>
      </form>
      <input type="file" onChange={handleImport} accept=".csv" />
      <DataGrid 
        rows={boq} 
        columns={columns} 
        getRowId={(row) => row.itemId || row.createdAt} // Use createdAt as fallback for unique ID
        pageSizeOptions={[5]} 
        autoHeight 
      />
    </Box>
  );
};

export default BoqBuilder;