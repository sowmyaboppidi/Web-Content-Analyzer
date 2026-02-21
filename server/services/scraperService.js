import axios from 'axios';
import config from '../config/env.js';

class ScraperError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'ScraperError';
    this.statusCode = statusCode;
  }
}

export async function fetchWebPage(url) {
  try {
    const response = await axios.get(url, {
      timeout: config.scraping.timeout,
      maxRedirects: config.scraping.maxRedirects,
      maxContentLength: config.scraping.maxContentLength,
      headers: {
        'User-Agent': config.scraping.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
      validateStatus: (status) => {
        return status >= 200 && status < 400;
      },
    });

    // Check content type
    const contentType = response.headers['content-type'] || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      throw new ScraperError(
        `Expected HTML content, but received: ${contentType}`,
        415
      );
    }

    // Check if we got content
    if (!response.data || typeof response.data !== 'string') {
      throw new ScraperError('No content received from URL');
    }

    return {
      html: response.data,
      finalUrl: response.request?.res?.responseUrl || url,
      statusCode: response.status,
      contentType: contentType,
    };
  } catch (error) {
    // Handle Axios errors
    if (error.response) {
      // Server responded with error status
      throw new ScraperError(
        `Failed to fetch URL: HTTP ${error.response.status}`,
        error.response.status
      );
    } else if (error.request) {
      // Request made but no response
      if (error.code === 'ECONNABORTED') {
        throw new ScraperError('Request timeout - server took too long to respond', 408);
      } else if (error.code === 'ENOTFOUND') {
        throw new ScraperError('Domain not found - check the URL', 404);
      } else if (error.code === 'ECONNREFUSED') {
        throw new ScraperError('Connection refused by server', 503);
      } else {
        throw new ScraperError(`Network error: ${error.message}`, 503);
      }
    } else if (error instanceof ScraperError) {
      throw error;
    } else {
      throw new ScraperError(`Scraping failed: ${error.message}`);
    }
  }
}
