import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Typography, Button, Box, CircularProgress, Card, CardContent, Grid } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [boq, setBoq] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setLoading(true);
    axios.get('http://localhost:5000/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setStats(res.data))
      .catch(() => toast.error('Error fetching stats'))
      .finally(() => setLoading(false));
    axios.get('http://localhost:5000/boq', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        const data = res.data;
        setBoq(data);
        const categorySums = data.reduce((acc, item) => {
          const cat = item.serviceCategory || 'Uncategorized';
          acc[cat] = (acc[cat] || 0) + (item.lineTotal || 0);
          return acc;
        }, {});
        setChartData(Object.keys(categorySums).map(cat => ({ category: cat, total: categorySums[cat] })));
      })
      .catch(() => toast.error('Error fetching BOQ'));
  }, []);

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.text('Dashboard Summary', 10, 10);
    doc.text(`Total Bid Value: $${stats.totalBidValue}`, 10, 20);
    doc.text(`BOQ Items: ${stats.boqItemCount}`, 10, 30);
    doc.text(`Avg Hourly Rate: $${stats.avgHourlyRate.toFixed(2)}`, 10, 40);
    doc.text(`Expiring Rates: ${stats.expiringRates}`, 10, 50);
    if (stats.invalidRateIds.length) doc.text(`Invalid Items: ${stats.invalidRateIds.join(', ')}`, 10, 60);
    doc.autoTable({
      head: [['Item ID', 'Description', 'Qty', 'Line Total']],
      body: boq.map(i => [i.itemId, i.itemDescription, i.qty, i.lineTotal]),
      startY: 70,
    });
    doc.save('quote.pdf');
  };

  if (loading) return <CircularProgress sx={{ m: 2 }} />;
  if (!stats) return <Typography color="error">Error loading data</Typography>;

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Dashboard</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md= {4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">Total Bid</Typography>
              <Typography variant="body2" color="text.secondary">${stats.totalBidValue}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md= {4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">Item Count</Typography>
              <Typography variant="body2" color="text.secondary">{stats.boqItemCount}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md= {4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">Avg Hourly Rate</Typography>
              <Typography variant="body2" color="text.secondary">${stats.avgHourlyRate.toFixed(2)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md= {4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">Expiring Rates</Typography>
              <Typography variant="body2" color="text.secondary">{stats.expiringRates}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="h6" sx={{ mt: 4 }}>Cost Breakdown by Category</Typography>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="total" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
      <Button variant="contained" onClick={exportPdf} sx={{ mt: 2 }}>Export PDF</Button>
    </Box>
  );
};

export default Dashboard;