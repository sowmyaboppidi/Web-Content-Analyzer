import rateLimit from 'express-rate-limit';
import config from '../config/env.js';

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    error: 'Too many requests from this IP',
    details: 'Please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting in test environment
  skip: (req) => config.nodeEnv === 'test',
});

export default limiter;
