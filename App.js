import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, IconButton, Drawer, List, ListItem, ListItemIcon, ListItemText, Box, ThemeProvider, createTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ListAltIcon from '@mui/icons-material/ListAlt';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './Login';
import Dashboard from './Dashboard';
import RateManagement from './RateManagement';
import BoqBuilder from './BoqBuilder';
import Instructions from './Instructions';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    error: { main: '#f44336' },
  },
  typography: { fontFamily: 'Roboto, sans-serif' },
});

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) return;
    setDrawerOpen(open);
  };

  const menuItems = [
    { text: 'Dashboard', icon: <HomeIcon />, path: '/' },
    { text: 'Rates', icon: <AttachMoneyIcon />, path: '/rates' },
    { text: 'BOQ', icon: <ListAltIcon />, path: '/boq' },
    { text: 'Instructions', icon: <HelpOutlineIcon />, path: '/instructions' },
    { text: 'Logout', icon: <LogoutIcon />, onClick: logout },
  ];

  return (
    <ThemeProvider theme={theme}>
      <Router>
        <ToastContainer />
        {token && (
          <AppBar position="static">
            <Toolbar>
              <IconButton edge="start" color="inherit" aria-label="menu" onClick={toggleDrawer(true)} sx={{ mr: 2, display: { sm: 'none' } }}>
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" sx={{ flexGrow: 1 }}>Quoting App</Typography>
              <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
                {menuItems.map((item) => (
                  <Button key={item.text} color="inherit" href={item.path} onClick={item.onClick} startIcon={item.icon}>
                    {item.text}
                  </Button>
                ))}
              </Box>
            </Toolbar>
          </AppBar>
        )}
        <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
          <Box sx={{ width: 250 }} role="presentation" onClick={toggleDrawer(false)} onKeyDown={toggleDrawer(false)}>
            <List>
              {menuItems.map((item) => (
                <ListItem button key={item.text} component="a" href={item.path} onClick={item.onClick}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
        <Routes>
          <Route path="/login" element={<Login setToken={setToken} />} />
          <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/rates" element={token ? <RateManagement /> : <Navigate to="/login" />} />
          <Route path="/boq" element={token ? <BoqBuilder /> : <Navigate to="/login" />} />
          <Route path="/instructions" element={token ? <Instructions /> : <Navigate to="/login" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;