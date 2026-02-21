import dotenv from 'dotenv';

dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  huggingFaceApiKey: process.env.HUGGING_FACE_API_KEY || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  
  // Scraping settings
  scraping: {
    timeout: 15000, // 15 seconds
    maxRedirects: 5,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    maxContentLength: 10 * 1024 * 1024, // 10MB
  },
  
  // Content processing
  content: {
    maxCharacters: 8000, // Target character limit for LLM
    maxWords: 2000,
  },
  
  // Cache settings
  cache: {
    ttl: 10 * 60 * 1000, // 10 minutes
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  },
};

export default config;
