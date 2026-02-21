import { body, validationResult } from 'express-validator';
import { validateUrl } from '../services/urlValidator.js';
import { fetchWebPage } from '../services/scraperService.js';
import { processHtmlContent } from '../services/contentProcessor.js';
import { generateAnalysis } from '../services/llmService.js';
import config from '../config/env.js';

// Simple in-memory cache
const cache = new Map();

// Cache cleanup interval
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > config.cache.ttl) {
      cache.delete(key);
    }
  }
}, 60000); // Clean every minute

export const analyzeUrlValidation = [
  body('url')
    .trim()
    .notEmpty()
    .withMessage('URL is required')
    .isString()
    .withMessage('URL must be a string')
    .isLength({ max: 2048 })
    .withMessage('URL is too long'),
];

export async function analyzeUrl(req, res, next) {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array().map(e => e.msg).join(', '),
      });
    }

    const { url } = req.body;

    // Check cache first
    const cacheKey = url.toLowerCase().trim();
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < config.cache.ttl) {
      console.log('Returning cached result for:', url);
      return res.json(cached.data);
    }

    // Step 1: Validate and sanitize URL
    let validatedUrl;
    try {
      validatedUrl = validateUrl(url);
    } catch (error) {
      return res.status(400).json({
        error: error.message || 'Invalid URL',
      });
    }

    // Step 2: Fetch the web page
    console.log('Fetching:', validatedUrl);
    const { html, finalUrl } = await fetchWebPage(validatedUrl);

    // Step 3: Process and extract content
    console.log('Processing content...');
    const extractedData = processHtmlContent(html, finalUrl);

    // Check if we got meaningful content
    if (!extractedData.content || extractedData.content.length < 50) {
      return res.status(422).json({
        error: 'Unable to extract meaningful content from this URL',
        details: 'The page may be empty, protected, or primarily JavaScript-rendered',
      });
    }

    // Step 4: Generate LLM analysis
    console.log('Generating analysis...');
    const analysis = await generateAnalysis(extractedData, finalUrl);

    // Prepare response
    const response = {
      analysis: analysis,
      extracted: {
        wordCount: extractedData.stats.wordCount,
        readingTimeEstimate: extractedData.stats.readingTimeEstimate,
        headingsCount: extractedData.stats.headingsCount,
        linksCount: extractedData.stats.linksCount,
      },
    };

    // Cache the result
    cache.set(cacheKey, {
      data: response,
      timestamp: Date.now(),
    });

    console.log('Analysis complete for:', finalUrl);
    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function healthCheck(req, res) {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    openaiConfigured: !!config.openaiApiKey && config.openaiApiKey.startsWith('sk-'),
  });
}
