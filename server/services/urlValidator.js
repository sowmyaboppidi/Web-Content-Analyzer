import { URL } from 'url';
import allowedDomains from '../config/allowedDomains.js';

// Private IP ranges and special addresses
const BLOCKED_PATTERNS = [
  // Localhost
  /^127\./,
  /^::1$/,
  /^localhost$/i,
  
  // Private IP ranges (IPv4)
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  
  // Link-local
  /^169\.254\./,
  /^fe80:/i,
  
  // Loopback
  /^0\.0\.0\.0$/,
  
  // Cloud metadata endpoints
  /^169\.254\.169\.254$/,
];

const BLOCKED_HOSTNAMES = [
  'localhost',
  'metadata.google.internal',
  '169.254.169.254',
];

class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = statusCode;
  }
}

export function validateUrl(urlString) {
  // Check if URL is provided
  if (!urlString || typeof urlString !== 'string') {
    throw new ValidationError('URL is required and must be a string');
  }

  // Trim and check length
  const trimmedUrl = urlString.trim();
  if (trimmedUrl.length === 0) {
    throw new ValidationError('URL cannot be empty');
  }

  if (trimmedUrl.length > 2048) {
    throw new ValidationError('URL is too long (max 2048 characters)');
  }

  // Parse URL
  let parsedUrl;
  try {
    parsedUrl = new URL(trimmedUrl);
  } catch (error) {
    throw new ValidationError('Invalid URL format');
  }

  // Check protocol
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new ValidationError('Only HTTP and HTTPS protocols are allowed');
  }

  // Check hostname exists
  if (!parsedUrl.hostname) {
    throw new ValidationError('URL must have a valid hostname');
  }

  // Check for blocked hostnames
  const hostname = parsedUrl.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    throw new ValidationError('Access to this hostname is not allowed');
  }

  // Check for IP address patterns
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(hostname)) {
      throw new ValidationError('Access to private/local IP addresses is not allowed');
    }
  }

  // Check for IPv6 localhost variations
  if (hostname.includes('::1') || hostname === '[::1]') {
    throw new ValidationError('Access to localhost is not allowed');
  }

  // Optional: Check against allowed domains whitelist
  if (allowedDomains.length > 0) {
    const isAllowed = allowedDomains.some(domain => {
      return hostname === domain || hostname.endsWith('.' + domain);
    });
    
    if (!isAllowed) {
      throw new ValidationError('This domain is not in the allowed list');
    }
  }

  // Additional security checks
  if (parsedUrl.username || parsedUrl.password) {
    throw new ValidationError('URLs with credentials are not allowed');
  }

  return parsedUrl.href;
}

export function sanitizeUrl(url) {
  try {
    const validated = validateUrl(url);
    return validated;
  } catch (error) {
    throw error;
  }
}
