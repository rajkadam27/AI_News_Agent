import axios from 'axios';

class NewsService {
  constructor() {
    this.sentHeadlines = new Map(); // Store title -> timestamp
    this.newsHistory = [];
    this.maxHistorySize = 50;
  }

  async fetchNews() {
    const newsPromises = [
      this.fetchWorldNews(),
      this.fetchIndianNews()
    ];

    try {
      const [worldNews, indianNews] = await Promise.allSettled(newsPromises);
      
      const allNews = [
        ...(worldNews.status === 'fulfilled' ? worldNews.value : []),
        ...(indianNews.status === 'fulfilled' ? indianNews.value : [])
      ];

      return this.filterNewNews(allNews);
    } catch (error) {
      console.error('Error fetching news:', error);
      return [];
    }
  }

  async fetchWorldNews() {
    // Using NewsAPI for world news
    const response = await axios.get(
      `https://newsapi.org/v2/top-headlines?category=general&language=en&pageSize=10&apiKey=${process.env.NEWS_API_KEY}`
    );
    
    return response.data.articles.map(article => ({
      ...article,
      category: 'World'
    }));
  }

  async fetchIndianNews() {
    // Using NewsAPI for Indian news
    const response = await axios.get(
      `https://newsapi.org/v2/top-headlines?country=in&pageSize=10&apiKey=${process.env.NEWS_API_KEY}`
    );
    
    return response.data.articles.map(article => ({
      ...article,
      category: 'India'
    }));
  }

  async filterNewNews(articles) {
    const newArticles = [];
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    for (const article of articles) {
      if (!article.title) continue;
      
      // Check if we sent this headline in the last hour
      const lastSent = this.sentHeadlines.get(article.title);
      if (lastSent && (now - lastSent) < oneHour) {
        continue;
      }

      // Use description as summary
      article.summary = article.description || article.title;

      // Add to sent headlines with timestamp and history
      this.sentHeadlines.set(article.title, now);
      this.addToHistory(article);
      newArticles.push(article);
    }

    return newArticles;
  }

  addToHistory(article) {
    const newsItem = {
      id: Date.now() + Math.random(),
      title: article.title,
      summary: article.summary,
      category: article.category,
      source: article.source?.name || 'Unknown',
      url: article.url,
      imageUrl: article.urlToImage,
      timestamp: new Date().toISOString()
    };

    this.newsHistory.unshift(newsItem);
    
    // Keep history size limited
    if (this.newsHistory.length > this.maxHistorySize) {
      this.newsHistory = this.newsHistory.slice(0, this.maxHistorySize);
    }
  }

  getNewsHistory(limit = 20) {
    return this.newsHistory.slice(0, limit);
  }
}

export default new NewsService();