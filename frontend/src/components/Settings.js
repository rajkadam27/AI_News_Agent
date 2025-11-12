import React from 'react';
import { 
  Card, CardContent, Typography, Switch, FormControlLabel, 
  Box, Chip, Button, Alert, Divider
} from '@mui/material';
import { Settings as SettingsIcon, Notifications, Language } from '@mui/icons-material';

const Settings = ({ settings, onSettingsChange }) => {
  const handleToggleNotifications = () => {
    onSettingsChange({
      ...settings,
      notificationsEnabled: !settings.notificationsEnabled
    });
  };

  const handleCategoryToggle = (category) => {
    const updatedCategories = settings.categories.includes(category)
      ? settings.categories.filter(cat => cat !== category)
      : [...settings.categories, category];
    
    onSettingsChange({
      ...settings,
      categories: updatedCategories
    });
  };

  const handleLanguageChange = (lang) => {
    onSettingsChange({ ...settings, language: lang });
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification('News Agent', {
          body: 'Notifications enabled successfully!',
          icon: '/favicon.ico'
        });
      }
    }
  };

  const categories = ['World', 'India', 'Technology', 'Business', 'Sports', 'Health'];
  const languages = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी'
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 2 }}>
        <SettingsIcon />
        Settings
      </Typography>

      {/* Notification Settings */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Notifications sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">Notification Settings</Typography>
          </Box>
          
          <FormControlLabel
            control={
              <Switch
                checked={settings.notificationsEnabled}
                onChange={handleToggleNotifications}
              />
            }
            label="Enable real-time notifications"
            sx={{ mb: 2 }}
          />

          <Button variant="outlined" onClick={requestNotificationPermission} sx={{ mb: 2 }}>
            Request Browser Permission
          </Button>

          <Alert severity={settings.notificationsEnabled ? 'success' : 'warning'}>
            Notifications are currently {settings.notificationsEnabled ? 'enabled' : 'disabled'}
          </Alert>
        </CardContent>
      </Card>

      {/* Category Settings */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>News Categories</Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select categories you want to receive:
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {categories.map(category => (
              <Chip
                key={category}
                label={category}
                clickable
                color={settings.categories.includes(category) ? 'primary' : 'default'}
                onClick={() => handleCategoryToggle(category)}
                variant={settings.categories.includes(category) ? 'filled' : 'outlined'}
              />
            ))}
          </Box>

          <Alert severity="info">
            Selected: {settings.categories.join(', ') || 'None'}
          </Alert>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Language sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">Language Settings</Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select language for news translation:
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {Object.entries(languages).map(([code, name]) => (
              <Chip
                key={code}
                label={name}
                clickable
                color={(settings.language || 'en') === code ? 'primary' : 'default'}
                onClick={() => handleLanguageChange(code)}
                variant={(settings.language || 'en') === code ? 'filled' : 'outlined'}
              />
            ))}
          </Box>

          <Alert severity="success">
            Current language: {languages[settings.language || 'en']}
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;