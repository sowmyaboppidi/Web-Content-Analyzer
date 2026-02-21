export function extractMainContent($) {
  let content = '';

  // Strategy 1: Look for <main> tag
  const mainElement = $('main');
  if (mainElement.length > 0) {
    content = mainElement.text();
  }

  // Strategy 2: Look for <article> tag
  if (!content || content.length < 200) {
    const articleElement = $('article');
    if (articleElement.length > 0) {
      content = articleElement.text();
    }
  }

  // Strategy 3: Look for common content containers
  if (!content || content.length < 200) {
    const contentSelectors = [
      '[role="main"]',
      '.main-content',
      '#main-content',
      '.content',
      '#content',
      '.post-content',
      '.entry-content',
      '.article-content',
      '.page-content',
    ];

    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        const text = element.text();
        if (text.length > content.length) {
          content = text;
        }
      }
    }
  }

  // Strategy 4: Look for the largest text block in body
  if (!content || content.length < 200) {
    const bodyDivs = $('body div, body section, body article');
    let maxLength = 0;
    
    bodyDivs.each((_, element) => {
      const text = $(element).clone().children().remove().end().text();
      if (text.length > maxLength) {
        maxLength = text.length;
        content = $(element).text();
      }
    });
  }

  // Fallback: Get all body text
  if (!content || content.length < 100) {
    content = $('body').text();
  }

  return content;
}

export function extractStructuredContent($) {
  const structured = {
    title: '',
    headings: [],
    paragraphs: [],
    lists: [],
  };

  // Title
  structured.title = $('h1').first().text().trim() || $('title').text().trim();

  // Headings
  $('h1, h2, h3, h4, h5, h6').each((_, element) => {
    const text = $(element).text().trim();
    if (text) {
      structured.headings.push({
        level: element.name,
        text: text,
      });
    }
  });

  // Paragraphs
  $('p').each((_, element) => {
    const text = $(element).text().trim();
    if (text && text.length > 20) { // Filter out very short paragraphs
      structured.paragraphs.push(text);
    }
  });

  // Lists
  $('ul, ol').each((_, element) => {
    const items = [];
    $(element).find('li').each((_, li) => {
      const text = $(li).text().trim();
      if (text) {
        items.push(text);
      }
    });
    if (items.length > 0) {
      structured.lists.push({
        type: element.name, // 'ul' or 'ol'
        items: items,
      });
    }
  });

  return structured;
}
