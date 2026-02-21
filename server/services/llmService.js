import { HfInference } from '@huggingface/inference';
import config from '../config/env.js';

let hfClient = null;

// Initialize Hugging Face client if API key is available
if (config.huggingFaceApiKey && config.huggingFaceApiKey.startsWith('hf_')) {
  hfClient = new HfInference(config.huggingFaceApiKey);
}

export async function generateAnalysis(extractedData, url) {
  // If no Hugging Face key, return fallback analysis
  if (!hfClient) {
    return generateFallbackAnalysis(extractedData, url);
  }

  try {
    const prompt = buildAnalysisPrompt(extractedData, url);
    
    // Using Mistral-7B model via Hugging Face Inference API with chat completion
    const response = await hfClient.chatCompletion({
      model: 'mistralai/Mistral-7B-Instruct-v0.2',
      messages: [
        {
          role: 'system',
          content: 'You are an expert content analyst. Analyze web content and return ONLY valid JSON without any markdown formatting or code blocks. Your response must be a valid JSON object that can be parsed directly.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const responseText = response.choices[0].message.content.trim();
    
    // Parse and validate JSON response
    let analysis;
    try {
      // Remove markdown code blocks if present
      let cleanedResponse = responseText;
      if (responseText.startsWith('```json')) {
        cleanedResponse = responseText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
      } else if (responseText.startsWith('```')) {
        cleanedResponse = responseText.replace(/^```\n?/, '').replace(/\n?```$/, '');
      }
      
      analysis = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse LLM response as JSON:', parseError);
      console.error('Response was:', responseText);
      // Return fallback if parsing fails
      return generateFallbackAnalysis(extractedData, url);
    }

    // Add source information
    analysis.source = {
      url: url,
      fetchedAt: new Date().toISOString(),
      title: extractedData.title,
      metaDescription: extractedData.metaDescription,
    };

    return analysis;
  } catch (error) {
    console.error('LLM analysis error:', error.message);
    
    // Return fallback analysis on error
    return generateFallbackAnalysis(extractedData, url);
  }
}

function buildAnalysisPrompt(data, url) {
  return `Analyze the following web content and return a comprehensive analysis as a JSON object.

URL: ${url}
Title: ${data.title}
Meta Description: ${data.metaDescription}

Headings:
${data.headings.map(h => `${h.level.toUpperCase()}: ${h.text}`).join('\n')}

Main Content:
${data.content}

Links Statistics:
- Internal Links: ${data.links.internal.length}
- External Links: ${data.links.external.length}

Word Count: ${data.stats.wordCount}

Return ONLY a JSON object (no markdown code blocks) with this exact structure:
{
  "executiveSummary": "2-3 sentence summary of the content",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "topicsAndThemes": [
    {"topic": "main topic", "evidence": "supporting evidence from content"}
  ],
  "contentType": "blog|news|docs|corporate|ecommerce|unknown",
  "targetAudience": "description of intended audience",
  "sentimentTone": "description of sentiment and tone",
  "qualityAssessment": {
    "clarity": "low|medium|high",
    "credibilitySignals": ["signal 1", "signal 2"],
    "readability": "easy|moderate|hard",
    "structure": "poor|ok|strong"
  },
  "seoInsights": {
    "titleQuality": "assessment of title",
    "metaDescriptionQuality": "assessment of meta description",
    "headingStructureNotes": "notes on heading structure",
    "internalLinksCount": ${data.links.internal.length},
    "externalLinksCount": ${data.links.external.length}
  },
  "actionableRecommendations": ["recommendation 1", "recommendation 2"],
  "risksAndCaveats": ["caveat 1", "caveat 2"]
}`;
}

function generateFallbackAnalysis(data, url) {
  const wordCount = data.stats.wordCount;
  const hasHeadings = data.headings.length > 0;
  const contentLength = data.content.length;
  
  // Determine content type based on URL and structure
  let contentType = 'unknown';
  const urlLower = url.toLowerCase();
  if (urlLower.includes('blog')) contentType = 'blog';
  else if (urlLower.includes('news')) contentType = 'news';
  else if (urlLower.includes('docs') || urlLower.includes('documentation')) contentType = 'docs';
  else if (urlLower.includes('shop') || urlLower.includes('product')) contentType = 'ecommerce';
  else contentType = 'corporate';

  return {
    source: {
      url: url,
      fetchedAt: new Date().toISOString(),
      title: data.title,
      metaDescription: data.metaDescription,
    },
    executiveSummary: `This page titled "${data.title}" contains approximately ${wordCount} words. ${data.metaDescription ? 'The page describes: ' + data.metaDescription.substring(0, 100) : 'No meta description is available.'}`,
    keyPoints: [
      `Page contains ${wordCount} words (${data.stats.readingTimeEstimate} reading time)`,
      `${data.headings.length} headings found in the content`,
      `${data.stats.linksCount} total links (${data.links.internal.length} internal, ${data.links.external.length} external)`,
    ],
    topicsAndThemes: data.headings.slice(0, 5).map(h => ({
      topic: h.text,
      evidence: `Heading level ${h.level} in document structure`,
    })),
    contentType: contentType,
    targetAudience: 'General web audience',
    sentimentTone: 'Neutral/informational',
    qualityAssessment: {
      clarity: wordCount > 500 && hasHeadings ? 'medium' : 'low',
      credibilitySignals: [
        data.metaDescription ? 'Has meta description' : 'Missing meta description',
        hasHeadings ? 'Structured with headings' : 'Limited structure',
      ],
      readability: wordCount < 500 ? 'easy' : wordCount < 1500 ? 'moderate' : 'hard',
      structure: hasHeadings ? 'ok' : 'poor',
    },
    seoInsights: {
      titleQuality: data.title && data.title.length > 10 ? 'Title is present' : 'Title is too short or missing',
      metaDescriptionQuality: data.metaDescription ? 'Meta description is present' : 'Meta description is missing',
      headingStructureNotes: `Page has ${data.headings.length} headings`,
      internalLinksCount: data.links.internal.length,
      externalLinksCount: data.links.external.length,
    },
    actionableRecommendations: [
      data.metaDescription ? null : 'Add a meta description for better SEO',
      hasHeadings ? null : 'Add headings to improve content structure',
      data.stats.linksCount < 5 ? 'Consider adding more internal and external links' : null,
      'This is a basic analysis. Configure Hugging Face API key for detailed insights.',
    ].filter(Boolean),
    risksAndCaveats: [
      'This is an automated fallback analysis without LLM insights',
      'Configure HUGGING_FACE_API_KEY environment variable for comprehensive analysis',
      'Analysis is based on basic content metrics only',
    ],
    _warning: 'Hugging Face API key not configured. This is a basic fallback analysis.',
  };
}
