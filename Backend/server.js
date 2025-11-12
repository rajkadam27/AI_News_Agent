import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cron from 'node-cron';
import dotenv from 'dotenv';

import newsService from './newsService.js';
import translationService from './translationService.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Store connected users and their preferences
const connectedUsers = new Map();

// Routes
app.get('/news/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const history = newsService.getNewsHistory(limit);
  res.json(history);
});

app.post('/settings', (req, res) => {
  const settings = req.body;
  res.json(settings);
});

app.post('/translate', async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    const translatedText = await translationService.translateText(text, targetLang);
    res.json({ translatedText });
  } catch (error) {
    console.error('Translation error:', error);
    res.json({ translatedText: req.body.text });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Initialize user settings
  connectedUsers.set(socket.id, {
    notificationsEnabled: true,
    categories: ['World', 'India', 'Technology', 'Business']
  });

  // Send initial history
  socket.emit('initial_history', newsService.getNewsHistory(10));

  socket.on('update_settings', (settings) => {
    connectedUsers.set(socket.id, {
      ...connectedUsers.get(socket.id),
      ...settings
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    connectedUsers.delete(socket.id);
  });
});

// Cron job to fetch news every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('Fetching latest news...');
  
  try {
    const newArticles = await newsService.fetchNews();
    
    if (newArticles.length > 0) {
      console.log(`Found ${newArticles.length} new articles`);
      
      // Send notifications to connected users
      connectedUsers.forEach((settings, socketId) => {
        if (settings.notificationsEnabled) {
          newArticles.forEach(article => {
            if (settings.categories.includes(article.category)) {
              io.to(socketId).emit('new_news', {
                id: Date.now() + Math.random(),
                title: article.title,
                summary: article.summary,
                category: article.category,
                source: article.source?.name || 'Unknown',
                url: article.url,
                imageUrl: article.urlToImage,
                timestamp: new Date().toISOString()
              });
            }
          });
        }
      });
    }
  } catch (error) {
    console.error('Error in news cron job:', error);
  }
});

// Initial news fetch on startup
setTimeout(async () => {
  console.log('Performing initial news fetch...');
  await newsService.fetchNews();
}, 5000);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});