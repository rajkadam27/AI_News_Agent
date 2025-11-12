import React from 'react';
import { 
  Grid, Card, CardMedia, CardContent, Typography, Chip, 
  Box, Link, IconButton, Tooltip
} from '@mui/material';
import { OpenInNew, Schedule } from '@mui/icons-material';

const NewsGrid = ({ news, title }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'World': 'primary',
      'India': 'secondary',
      'Technology': 'success',
      'Business': 'warning',
      'Sports': 'info',
      'Health': 'error'
    };
    return colors[category] || 'default';
  };

  if (!news || news.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          No news available
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
        {title}
      </Typography>
      
      <Grid container spacing={3}>
        {news.map((item, index) => (
          <Grid item xs={12} sm={6} md={4} key={item.id || index}>
            <Card 
              sx={{ 
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              {/* News Image */}
              <CardMedia
                component="img"
                height="200"
                image={item.imageUrl || item.urlToImage || 'https://via.placeholder.com/400x200?text=News'}
                alt={item.title}
                sx={{ objectFit: 'cover' }}
              />
              
              <CardContent sx={{ flexGrow: 1, p: 2 }}>
                {/* Category and Time */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Chip 
                    label={item.category} 
                    color={getCategoryColor(item.category)}
                    size="small"
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Schedule sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">
                      {formatTime(item.timestamp)}
                    </Typography>
                  </Box>
                </Box>

                {/* Title */}
                <Typography 
                  variant="h6" 
                  sx={{ 
                    mb: 1,
                    fontWeight: 'bold',
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {item.title}
                </Typography>

                {/* Summary */}
                {item.summary && (
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ 
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.4
                    }}
                  >
                    {item.summary}
                  </Typography>
                )}

                {/* Source and Read More */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mt: 'auto'
                }}>
                  <Typography variant="caption" color="text.secondary">
                    {item.source || 'Unknown'}
                  </Typography>
                  
                  {item.url && (
                    <Tooltip title="Read full article">
                      <IconButton
                        component={Link}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        color="primary"
                      >
                        <OpenInNew fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default NewsGrid;