import React from 'react';
import { Box, Typography, Stepper, Step, StepLabel, StepContent, Paper, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LoginIcon from '@mui/icons-material/Login';
import RateReviewIcon from '@mui/icons-material/RateReview';
import BuildIcon from '@mui/icons-material/Build';
import DashboardIcon from '@mui/icons-material/Dashboard';
import UploadIcon from '@mui/icons-material/Upload';

const Instructions = () => {
  const steps = [
    {
      label: 'Login or Register',
      description: `Start by creating an account or logging in to access the app's features.`,
      icon: <LoginIcon />,
      content: (
        <List>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Enter your username and password." />
          </ListItem>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="If new, click 'Register' to create an account." />
          </ListItem>
        </List>
      ),
    },
    {
      label: 'Manage Rates',
      description: `Add or edit service rates for your quotes.`,
      icon: <RateReviewIcon />,
      content: (
        <List>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Go to the Rates page from the navigation bar." />
          </ListItem>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Fill in the form and click 'Add' or 'Update'." />
          </ListItem>
        </List>
      ),
    },
    {
      label: 'Build BOQ',
      description: `Create your Bill of Quantities by adding items.`,
      icon: <BuildIcon />,
      content: (
        <List>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Navigate to BOQ page." />
          </ListItem>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Select a rate to auto-calculate totals." />
          </ListItem>
          <ListItem>
            <ListItemIcon><UploadIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Optionally import from CSV." />
          </ListItem>
        </List>
      ),
    },
    {
      label: 'View Dashboard',
      description: `See summaries and export your quote.`,
      icon: <DashboardIcon />,
      content: (
        <List>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Check total bid and stats on Dashboard." />
          </ListItem>
          <ListItem>
            <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Click 'Export PDF' to download." />
          </ListItem>
        </List>
      ),
    },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>Instructions for Beginners</Typography>
      <Typography variant="body1" gutterBottom>Follow this step-by-step guide to get started with the Quoting App.</Typography>
      <Stepper nonLinear orientation="vertical">
        {steps.map((step, index) => (
          <Step key={step.label} active={true}>
            <StepLabel icon={step.icon}>
              <Typography variant="h6">{step.label}</Typography>
            </StepLabel>
            <StepContent>
              <Paper elevation={3} sx={{ p: 2 }}>
                <Typography>{step.description}</Typography>
                {step.content}
              </Paper>
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

export default Instructions;