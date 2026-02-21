import * as cheerio from 'cheerio';
import { cleanText, truncateText, estimateReadingTime } from '../utils/textCleaner.js';
import { extractMainContent } from '../utils/contentExtractor.js';

export function processHtmlContent(html, url) {
  const $ = cheerio.load(html);

  // Remove unwanted elements
  removeUnwantedElements($);

  // Extract metadata
  const title = extractTitle($);
  const metaDescription = extractMetaDescription($);

  // Extract headings
  const headings = extractHeadings($);

  // Extract links
  const links = extractLinks($, url);

  // Extract main content
  const mainContent = extractMainContent($);

  // Clean and process text
  const cleanedText = cleanText(mainContent);

  // Calculate statistics
  const wordCount = countWords(cleanedText);
  const readingTime = estimateReadingTime(wordCount);

  // Truncate if too long
  const processedText = truncateText(cleanedText, 8000);

  return {
    title,
    metaDescription,
    headings,
    links,
    content: processedText,
    stats: {
      wordCount,
      readingTimeEstimate: readingTime,
      headingsCount: headings.length,
      linksCount: links.internal.length + links.external.length,
      wasTruncated: processedText.length < cleanedText.length,
    },
  };
}

function removeUnwantedElements($) {
  // Remove scripts, styles, and other non-content elements
  const selectorsToRemove = [
    'script',
    'style',
    'noscript',
    'iframe',
    'embed',
    'object',
    
    // Common navigation and UI elements
    'nav',
    'header',
    'footer',
    '[role="navigation"]',
    '[role="banner"]',
    '[role="contentinfo"]',
    
    // Sidebars and auxiliary content
    'aside',
    '.sidebar',
    '.side-bar',
    '#sidebar',
    
    // Ads and promotions
    '.ad',
    '.ads',
    '.advertisement',
    '[id*="ad-"]',
    '[class*="ad-"]',
    '[class*="advert"]',
    
    // Cookie banners and overlays
    '.cookie',
    '.consent',
    '.gdpr',
    '[class*="cookie"]',
    '[class*="consent"]',
    
    // Social share buttons
    '.social-share',
    '.share-buttons',
    '.social-buttons',
    '[class*="share"]',
    
    // Comments
    '.comments',
    '.comment-section',
    '#comments',
    '[class*="comment"]',
    
    // Related/recommended content widgets
    '.related',
    '.recommended',
    '.suggestions',
    '[class*="related"]',
    
    // Forms (often newsletter signups)
    'form',
    
    // Hidden elements
    '[style*="display: none"]',
    '[style*="display:none"]',
    '[hidden]',
  ];

  selectorsToRemove.forEach(selector => {
    $(selector).remove();
  });
}

function extractTitle($) {
  // Try multiple sources for title
  let title = $('title').first().text().trim();
  
  if (!title) {
    title = $('meta[property="og:title"]').attr('content');
  }
  
  if (!title) {
    title = $('h1').first().text().trim();
  }
  
  return title || 'Untitled Page';
}

function extractMetaDescription($) {
  let description = $('meta[name="description"]').attr('content');
  
  if (!description) {
    description = $('meta[property="og:description"]').attr('content');
  }
  
  return description || '';
}

function extractHeadings($) {
  const headings = [];
  const headingTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  
  headingTags.forEach(tag => {
    $(tag).each((_, element) => {
      const text = $(element).text().trim();
      if (text) {
        headings.push({
          level: tag,
          text: text,
        });
      }
    });
  });
  
  return headings;
}

function extractLinks($, baseUrl) {
  const links = {
    internal: [],
    external: [],
  };
  
  try {
    const urlObj = new URL(baseUrl);
    const baseDomain = urlObj.hostname;
    
    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) {
        return;
      }
      
      try {
        const absoluteUrl = new URL(href, baseUrl);
        const linkText = $(element).text().trim();
        
        const linkObj = {
          url: absoluteUrl.href,
          text: linkText,
        };
        
        if (absoluteUrl.hostname === baseDomain) {
          links.internal.push(linkObj);
        } else {
          links.external.push(linkObj);
        }
      } catch (e) {
        // Invalid URL, skip
      }
    });
  } catch (e) {
    // Invalid base URL, return empty links
  }
  
  return links;
}

function countWords(text) {
  if (!text) return 0;
  return text.split(/\s+/).filter(word => word.length > 0).length;
}
