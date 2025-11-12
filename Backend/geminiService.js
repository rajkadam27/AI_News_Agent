import { GoogleGenerativeAI } from '@google/generative-ai';

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
  }

  async summarizeNews(headline, description) {
    try {
      const prompt = `
        Summarize this news article in 2 sentences maximum. Keep it concise and informative:
        
        Headline: ${headline}
        Description: ${description || 'No description available'}
        
        Provide only the summary, no additional text.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Gemini API Error:', error);
      return description || headline;
    }
  }

  async categorizeNews(headline) {
    try {
      const prompt = `
        Categorize this news headline into one of these categories: 
        "World", "India", "Technology", "Sports", "Business", "Entertainment", "Health"
        
        Headline: "${headline}"
        
        Respond with only the category name.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Gemini Categorization Error:', error);
      return "General";
    }
  }
}

export default new GeminiService();