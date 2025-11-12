import axios from 'axios';

class TranslationService {
  constructor() {
    this.cache = new Map();
  }

  async translateText(text, targetLang) {
    if (targetLang === 'en') return text;
    
    const cacheKey = `${text}_${targetLang}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await axios.get(`https://api.mymemory.translated.net/get`, {
        params: {
          q: text.substring(0, 500), // Limit text length
          langpair: `en|${targetLang}`,
          de: 'news-agent@example.com'
        },
        timeout: 5000
      });

      const translatedText = response.data?.responseData?.translatedText || text;
      this.cache.set(cacheKey, translatedText);
      return translatedText;
    } catch (error) {
      console.error('Translation error:', error.message);
      return text;
    }
  }

  async translateNews(newsItem, targetLang) {
    if (targetLang === 'en') return newsItem;

    try {
      const translatedTitle = await this.translateText(newsItem.title, targetLang);
      const translatedSummary = newsItem.summary ? 
        await this.translateText(newsItem.summary, targetLang) : null;

      return {
        ...newsItem,
        title: translatedTitle,
        summary: translatedSummary,
        originalTitle: newsItem.title,
        originalSummary: newsItem.summary
      };
    } catch (error) {
      console.error('News translation error:', error);
      return newsItem;
    }
  }
}

export default new TranslationService();