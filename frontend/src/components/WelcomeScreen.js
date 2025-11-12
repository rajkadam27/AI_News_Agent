import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

const WelcomeScreen = () => {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        textAlign: 'center'
      }}
    >
      <Box
        sx={{
          mb: 4,
          animation: 'bounce 2s infinite',
          '@keyframes bounce': {
            '0%, 20%, 50%, 80%, 100%': {
              transform: 'translateY(0)'
            },
            '40%': {
              transform: 'translateY(-20px)'
            },
            '60%': {
              transform: 'translateY(-10px)'
            }
          }
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: '4rem',
            mb: 2,
            textShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}
        >
          📰
        </Typography>
      </Box>

      <Typography
        variant="h3"
        sx={{
          fontWeight: 700,
          mb: 2,
          textShadow: '0 2px 10px rgba(0,0,0,0.3)',
          letterSpacing: '-0.02em'
        }}
      >
        News Agent
      </Typography>

      <Typography
        variant="h6"
        sx={{
          mb: 4,
          opacity: 0.9,
          maxWidth: 600,
          lineHeight: 1.6
        }}
      >
        Your intelligent news companion delivering real-time updates from around the world
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <CircularProgress 
          size={24} 
          sx={{ color: 'rgba(255,255,255,0.8)' }} 
        />
        <Typography variant="body1" sx={{ opacity: 0.8 }}>
          Loading latest news...
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          bottom: 40,
          display: 'flex',
          gap: 3,
          opacity: 0.7
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6">🌍</Typography>
          <Typography variant="caption">World News</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6">🇮🇳</Typography>
          <Typography variant="caption">India News</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6">🔔</Typography>
          <Typography variant="caption">Live Alerts</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6">🌐</Typography>
          <Typography variant="caption">Multi-Language</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default WelcomeScreen;