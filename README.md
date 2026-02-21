# MERN Web Content Analyzer

A full-stack web application that scrapes, analyzes, and generates comprehensive LLM-powered insights from any website URL.

## Features

- **Smart Web Scraping**: Extracts meaningful content while filtering out navigation, ads, cookie banners, and boilerplate
- **Content Processing**: Intelligent content extraction, cleaning, and truncation for optimal LLM processing
- **LLM Analysis**: Generates structured reports with executive summaries, key points, themes, sentiment, quality assessment, SEO insights, and actionable recommendations
- **Security**: SSRF protection, rate limiting, input validation, security headers
- **Caching**: In-memory cache (10-min TTL) to reduce redundant LLM calls
- **UX**: Progress indicators, expandable sections, responsive design, clear error handling

## Tech Stack

- **Backend**: Node.js 18+, Express.js, Axios, Cheerio, Hugging Face Inference API
- **Frontend**: React 18, Vite, Tailwind CSS
- **Security**: Helmet, CORS, express-validator, rate limiting

## Project Structure

```
mern-web-analyzer/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── services/    # API service layer
│   │   ├── utils/       # Client utilities
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── ...config files
├── server/              # Express backend
│   ├── config/          # Environment & configuration
│   ├── controllers/     # Request handlers
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Server utilities
│   └── server.js
└── package.json         # Root package with concurrent dev scripts
```

## Installation & Setup

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Hugging Face API key (get from https://huggingface.co/settings/tokens)

### Step 1: Install Dependencies

```bash
# Install root dependencies and all subprojects
npm run install-all

# Or manually:
npm install
cd server && npm install
cd ../client && npm install
```

### Step 2: Configure Environment Variables

#### Server (.env)
Create `server/.env` from `server/.env.example`:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
HUGGING_FACE_API_KEY=hf-your-huggingface-api-key-here
CLIENT_URL=http://localhost:5173
```

#### Client (.env)
Create `client/.env` from `client/.env.example`:

```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### Step 3: Run Development Servers

From the root directory:

```bash
npm run dev
```

This starts both servers concurrently:
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

Or run separately:
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## API Documentation

### POST /api/analyze

Analyzes a website URL and returns structured insights.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response (Success):**
```json
{
  "analysis": {
    "source": {
      "url": "https://example.com",
      "fetchedAt": "2026-02-20T10:30:00.000Z",
      "title": "Example Domain",
      "metaDescription": "..."
    },
    "executiveSummary": "...",
    "keyPoints": ["...", "..."],
    "topicsAndThemes": [
      { "topic": "...", "evidence": "..." }
    ],
    "contentType": "blog|news|docs|corporate|ecommerce|unknown",
    "targetAudience": "...",
    "sentimentTone": "...",
    "qualityAssessment": {
      "clarity": "low|medium|high",
      "credibilitySignals": ["..."],
      "readability": "easy|moderate|hard",
      "structure": "poor|ok|strong"
    },
    "seoInsights": {
      "titleQuality": "...",
      "metaDescriptionQuality": "...",
      "headingStructureNotes": "...",
      "internalLinksCount": 10,
      "externalLinksCount": 5
    },
    "actionableRecommendations": ["...", "..."],
    "risksAndCaveats": ["...", "..."]
  },
  "extracted": {
    "wordCount": 1500,
    "readingTimeEstimate": "6 min",
    "headingsCount": 12,
    "linksCount": 15
  }
}
```

**Response (Error):**
```json
{
  "error": "Error message",
  "details": "Additional context"
}
```

## Security Features

### URL Validation & SSRF Protection
- Only http/https protocols allowed
- Blocks localhost (127.0.0.1, ::1)
- Blocks private IP ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
- Blocks cloud metadata endpoints (169.254.169.254)
- URL normalization and length limits
- Maximum 5 redirects

### Security Headers
- Helmet middleware for HTTP security headers
- CORS configuration with allowed origins
- Content Security Policy
- XSS Protection

### Rate Limiting
- 100 requests per 15 minutes per IP
- Prevents abuse and excessive API calls

### Input Validation
- express-validator for request validation
- Sanitization of user inputs
- Content-Type checking

## Test URLs

Try these URLs to test the analyzer:

1. **Blog Post**: https://huggingface.co/blog
2. **Documentation**: https://nodejs.org/en/docs/
3. **News Article**: https://www.bbc.com/news

## Troubleshooting

### Missing Hugging Face API Key
If `HUGGING_FACE_API_KEY` is not set, the app will:
- Return a graceful fallback analysis (non-LLM summary)
- Include a warning message
- Continue to work with basic content extraction

### Port Already in Use
If port 5000 or 5173 is taken:
- Change `PORT` in `server/.env`
- Change `VITE_API_URL` in `client/.env`
- Update CORS config in `server/middleware/corsConfig.js`

### CORS Errors
Ensure:
- `CLIENT_URL` in `server/.env` matches your frontend URL
- Both servers are running
- No browser extensions blocking requests

## Production Deployment

### Build Frontend
```bash
cd client
npm run build
```

### Environment Variables
Set production environment variables:
- `NODE_ENV=production`
- `HUGGING_FACE_API_KEY=<your-key>`
- `CLIENT_URL=<your-production-frontend-url>`

### Run Production Server
```bash
npm start
```

Consider using PM2 or Docker for production deployments.

## License

MIT

## Contributing

Pull requests welcome! Please ensure:
- Code follows existing style
- All security measures remain intact
- Error handling is comprehensive
