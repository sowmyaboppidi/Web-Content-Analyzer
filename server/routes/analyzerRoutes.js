import express from 'express';
import {
  analyzeUrl,
  analyzeUrlValidation,
  healthCheck,
} from '../controllers/analyzerController.js';

const router = express.Router();

// Health check endpoint
router.get('/health', healthCheck);

// Main analysis endpoint
router.post('/analyze', analyzeUrlValidation, analyzeUrl);

export default router;
