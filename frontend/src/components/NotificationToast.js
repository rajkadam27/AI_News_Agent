import React from 'react';
import { 
  Snackbar, Alert, Box, Typography, Avatar, IconButton
} from '@mui/material';
import { Close, OpenInNew } from '@mui/icons-material';

const NotificationToast = ({ open, onClose, newsData }) => {
  if (!newsData) return null;

  const handleReadMore = () => {
    if (newsData.url) {
      window.open(newsData.url, '_blank');
    }
    onClose();
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ mt: 8 }}
    >
      <Alert
        severity="info"
        onClose={onClose}
        sx={{
          width: 400,
          borderRadius: 2,
          boxShadow: 4,
          '& .MuiAlert-message': {
            width: '100%'
          }
        }}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            {newsData.url && (
              <IconButton
                size="small"
                onClick={handleReadMore}
                sx={{ color: 'primary.main' }}
              >
                <OpenInNew fontSize="small" />
              </IconButton>
            )}
            <IconButton size="small" onClick={onClose}>
              <Close fontSize="small" />
            </IconButton>
          </Box>
        }
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Avatar
            src={newsData.imageUrl || newsData.urlToImage}
            sx={{ 
              width: 48, 
              height: 48, 
              bgcolor: 'primary.main',
              fontSize: '1.2rem'
            }}
          >
            📰
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant="subtitle2" 
              sx={{ 
                fontWeight: 'bold',
                color: 'primary.main',
                mb: 0.5
              }}
            >
              {newsData.category} News
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                lineHeight: 1.4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {newsData.title}
            </Typography>
            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{ mt: 1, display: 'block' }}
            >
              {newsData.source} • Just now
            </Typography>
          </Box>
        </Box>
      </Alert>
    </Snackbar>
  );
};

export default NotificationToast;