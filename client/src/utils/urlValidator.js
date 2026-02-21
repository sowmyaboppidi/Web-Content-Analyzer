export function validateUrl(urlString) {
  if (!urlString || typeof urlString !== 'string') {
    return { valid: false, error: 'URL is required' };
  }

  const trimmed = urlString.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: 'URL cannot be empty' };
  }

  if (trimmed.length > 2048) {
    return { valid: false, error: 'URL is too long' };
  }

  // Basic URL pattern
  const urlPattern = /^https?:\/\/.+\..+/i;
  if (!urlPattern.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid URL (e.g., https://example.com)' };
  }

  // Try to parse
  try {
    const url = new URL(trimmed);
    
    // Check protocol
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTP and HTTPS URLs are supported' };
    }

    // Check for localhost
    const hostname = url.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return { valid: false, error: 'Localhost URLs are not allowed' };
    }

    // Check for private IPs
    if (hostname.startsWith('192.168.') || hostname.startsWith('10.') || hostname.startsWith('172.')) {
      return { valid: false, error: 'Private IP addresses are not allowed' };
    }

    return { valid: true, url: url.href };
  } catch (e) {
    return { valid: false, error: 'Invalid URL format' };
  }
}

export function normalizeUrl(urlString) {
  try {
    const trimmed = urlString.trim();
    
    // Add https:// if no protocol
    if (!/^https?:\/\//i.test(trimmed)) {
      return 'https://' + trimmed;
    }
    
    return trimmed;
  } catch (e) {
    return urlString;
  }
}
