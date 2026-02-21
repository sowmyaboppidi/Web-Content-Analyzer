import express from 'express';
import config from './config/env.js';
import corsConfig from './middleware/corsConfig.js';
import securityHeaders from './middleware/securityHeaders.js';
import rateLimiter from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';
import analyzerRoutes from './routes/analyzerRoutes.js';

const app = express();

// Middleware
app.use(securityHeaders);
app.use(corsConfig);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate limiting
app.use('/api/', rateLimiter);

// Routes
app.use('/api', analyzerRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'MERN Web Content Analyzer API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      analyze: 'POST /api/analyze',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${config.nodeEnv}`);
  console.log(`🤖 OpenAI configured: ${config.openaiApiKey ? 'Yes' : 'No (using fallback)'}`);
  console.log(`🌐 CORS allowed origin: ${config.clientUrl}`);
});

export default app;
