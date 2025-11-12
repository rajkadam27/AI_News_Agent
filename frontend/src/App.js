import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { 
  ThemeProvider, createTheme, CssBaseline, Box, AppBar, Toolbar, 
  Typography, IconButton, Drawer, List, ListItem, ListItemIcon, 
  ListItemText, Container, Select, MenuItem, FormControl
} from '@mui/material';
import { 
  Brightness4, Brightness7, Notifications, Article, Settings as SettingsIcon,
  History
} from '@mui/icons-material';
import NewsGrid from './components/NewsGrid';
import Settings from './components/Settings';
import NotificationToast from './components/NotificationToast';

const socket = io('http://localhost:5001');
const drawerWidth = 240;

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeView, setActiveView] = useState('recent');
  const [notifications, setNotifications] = useState([]);
  const [newsHistory, setNewsHistory] = useState([]);
  const [recentNews, setRecentNews] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [language, setLanguage] = useState('en');
  const [currentLang, setCurrentLang] = useState('en');
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    categories: ['World', 'India'],
    language: 'en'
  });
  const [toastOpen, setToastOpen] = useState(false);
  const [toastData, setToastData] = useState(null);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#1976d2' },
      secondary: { main: '#dc004e' }
    }
  });

  useEffect(() => {
    fetchSettings();
    fetchNewsHistory();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    
    socket.on('new_news', handleNewsUpdate);
    socket.on('connect', () => {
      console.log('Connected to server');
    });
    
    return () => {
      socket.off('new_news', handleNewsUpdate);
      socket.off('connect');
    };
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('http://localhost:5001/settings');
      const data = await response.json();
      setSettings(data);
      setLanguage(data.language || 'en');
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchNewsHistory = async () => {
    try {
      const response = await fetch('http://localhost:5001/news/history');
      const data = await response.json();
      
      // Ensure original text is preserved
      const processedData = data.map(item => ({
        ...item,
        originalTitle: item.originalTitle || item.title,
        originalSummary: item.originalSummary || item.summary
      }));
      
      setNewsHistory(processedData);
      setRecentNews(processedData.slice(0, 12));
    } catch (error) {
      console.error('Error fetching news history:', error);
    }
  };

  const handleNewsUpdate = async (newsItem) => {
    console.log('Received news update:', newsItem);
    
    // Store original text and translate if needed
    const processedItem = {
      ...newsItem,
      originalTitle: newsItem.originalTitle || newsItem.title,
      originalSummary: newsItem.originalSummary || newsItem.summary
    };
    
    // Translate if current language is not English
    if (currentLang !== 'en') {
      const translatedTitle = await translateText(processedItem.originalTitle, currentLang);
      const translatedSummary = processedItem.originalSummary ? 
        await translateText(processedItem.originalSummary, currentLang) : null;
      
      processedItem.title = translatedTitle;
      processedItem.summary = translatedSummary;
    }
    
    setNewsHistory(prev => [processedItem, ...prev]);
    setRecentNews(prev => [processedItem, ...prev.slice(0, 11)]);
    
    if (settings.notificationsEnabled) {
      setNotifications(prev => [processedItem, ...prev.slice(0, 4)]);
      setUnreadCount(prev => prev + 1);
      setToastData(processedItem);
      setToastOpen(true);

      if (Notification.permission === 'granted') {
        new Notification(`${processedItem.category} News`, {
          body: processedItem.title,
          icon: processedItem.imageUrl || processedItem.urlToImage || '/favicon.ico'
        });
      }
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const response = await fetch('http://localhost:5001/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
      const data = await response.json();
      setSettings(data);
      setLanguage(data.language || 'en');
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const handleLanguageChange = async (newLang) => {
    setLanguage(newLang);
    setCurrentLang(newLang);
    const newSettings = { ...settings, language: newLang };
    await updateSettings(newSettings);
    
    // Always translate when language changes
    await translateAllNews(newLang);
  };

  const translateAllNews = async (targetLang) => {
    try {
      // Translate recent news
      const translatedRecent = await Promise.all(
        recentNews.map(async (item) => {
          // Use original text if available, otherwise current text
          const sourceTitle = item.originalTitle || item.title;
          const sourceSummary = item.originalSummary || item.summary;
          
          if (targetLang === 'en') {
            return {
              ...item,
              title: sourceTitle,
              summary: sourceSummary,
              originalTitle: sourceTitle,
              originalSummary: sourceSummary
            };
          }
          
          const translatedTitle = await translateText(sourceTitle, targetLang);
          const translatedSummary = sourceSummary ? await translateText(sourceSummary, targetLang) : null;
          
          return {
            ...item,
            title: translatedTitle,
            summary: translatedSummary,
            originalTitle: sourceTitle,
            originalSummary: sourceSummary
          };
        })
      );
      setRecentNews(translatedRecent);

      // Translate news history
      const translatedHistory = await Promise.all(
        newsHistory.map(async (item) => {
          // Use original text if available, otherwise current text
          const sourceTitle = item.originalTitle || item.title;
          const sourceSummary = item.originalSummary || item.summary;
          
          if (targetLang === 'en') {
            return {
              ...item,
              title: sourceTitle,
              summary: sourceSummary,
              originalTitle: sourceTitle,
              originalSummary: sourceSummary
            };
          }
          
          const translatedTitle = await translateText(sourceTitle, targetLang);
          const translatedSummary = sourceSummary ? await translateText(sourceSummary, targetLang) : null;
          
          return {
            ...item,
            title: translatedTitle,
            summary: translatedSummary,
            originalTitle: sourceTitle,
            originalSummary: sourceSummary
          };
        })
      );
      setNewsHistory(translatedHistory);

    } catch (error) {
      console.error('Translation error:', error);
    }
  };

  const translateText = async (text, targetLang) => {
    try {
      const response = await fetch('http://localhost:5001/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang })
      });
      const data = await response.json();
      return data.translatedText || text;
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  };

  const handleViewChange = (view) => {
    setActiveView(view);
    if (view === 'notifications') {
      setUnreadCount(0);
    }
  };

  const languages = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी'
  };

  const menuItems = [
    { text: 'Recent News', icon: <Article />, view: 'recent' },
    { text: 'Notifications', icon: <Notifications />, view: 'notifications', badge: unreadCount },
    { text: 'All News', icon: <History />, view: 'history' },
    { text: 'Settings', icon: <SettingsIcon />, view: 'settings' },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'recent':
        return <NewsGrid news={recentNews} title="Recent News" />;
      case 'notifications':
        return <NewsGrid news={notifications} title="Notifications" />;
      case 'history':
        return <NewsGrid news={newsHistory} title="All News" />;
      case 'settings':
        return <Settings settings={settings} onSettingsChange={updateSettings} />;
      default:
        return <NewsGrid news={recentNews} title="Recent News" />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex' }}>
        {/* Top AppBar */}
        <AppBar 
          position="fixed" 
          sx={{ 
            width: `calc(100% - ${drawerWidth}px)`, 
            ml: `${drawerWidth}px`
          }}
        >
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              📰 News Agent
            </Typography>
            
            <FormControl size="small" sx={{ minWidth: 120, mr: 2 }}>
              <Select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                sx={{ color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' } }}
              >
                {Object.entries(languages).map(([code, name]) => (
                  <MenuItem key={code} value={code}>{name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <IconButton color="inherit" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Sidebar */}
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box'
            },
          }}
        >
          <Toolbar>
            <Typography variant="h6">Menu</Typography>
          </Toolbar>
          
          <List>
            {menuItems.map((item) => (
              <ListItem
                button
                key={item.text}
                onClick={() => handleViewChange(item.view)}
                selected={activeView === item.view}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
                {item.badge > 0 && (
                  <Box
                    sx={{
                      backgroundColor: 'error.main',
                      color: 'white',
                      borderRadius: '50%',
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem'
                    }}
                  >
                    {item.badge}
                  </Box>
                )}
              </ListItem>
            ))}
          </List>
        </Drawer>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: 'background.default',
            minHeight: '100vh',
            pt: 8
          }}
        >
          <Container maxWidth="xl" sx={{ py: 3 }}>
            {renderContent()}
          </Container>
        </Box>

        <NotificationToast
          open={toastOpen}
          onClose={() => setToastOpen(false)}
          newsData={toastData}
        />
      </Box>
    </ThemeProvider>
  );
}

export default App;