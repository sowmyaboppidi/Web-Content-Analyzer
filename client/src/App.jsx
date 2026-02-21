import { useState } from 'react';
import UrlInput from './components/UrlInput';
import AnalysisReport from './components/AnalysisReport';
import LoadingIndicator from './components/LoadingIndicator';
import ErrorDisplay from './components/ErrorDisplay';
import ProgressBar from './components/ProgressBar';
import { analyzeUrl } from './services/apiService';

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(null);

  const handleAnalyze = async (url) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setCurrentStep('scraping');

    try {
      // Simulate progress steps
      setTimeout(() => setCurrentStep('processing'), 1000);
      setTimeout(() => setCurrentStep('analyzing'), 2000);

      const data = await analyzeUrl(url);
      setResult(data);
      setCurrentStep(null);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
      setCurrentStep(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismissError = () => {
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🌐 Web Content Analyzer
              </h1>
              <p className="text-gray-600 mt-1">
                AI-powered insights for any website
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                Powered by AI
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* URL Input Section */}
        {!result && (
          <div className="mb-8">
            <UrlInput onSubmit={handleAnalyze} isLoading={isLoading} />
          </div>
        )}

        {/* Progress Bar */}
        {isLoading && currentStep && (
          <div className="card max-w-3xl mx-auto mb-8">
            <ProgressBar currentStep={currentStep} />
          </div>
        )}

        {/* Loading State */}
        {isLoading && !currentStep && (
          <div className="card max-w-3xl mx-auto">
            <LoadingIndicator message="Analyzing website..." />
          </div>
        )}

        {/* Error Display */}
        {error && !isLoading && (
          <div className="max-w-3xl mx-auto mb-8">
            <ErrorDisplay error={error} onDismiss={handleDismissError} />
            <div className="text-center mt-6">
              <button
                onClick={() => setError(null)}
                className="btn-primary"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Analysis Report */}
        {result && !isLoading && (
          <div className="animate-fadeIn">
            <AnalysisReport data={result} />
          </div>
        )}

        {/* Features Section (shown when no analysis) */}
        {!result && !isLoading && !error && (
          <div className="mt-12 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <FeatureCard
              icon="🎯"
              title="Smart Extraction"
              description="Intelligently extracts meaningful content while filtering out ads, navigation, and boilerplate"
            />
            <FeatureCard
              icon="🤖"
              title="AI Analysis"
              description="Generates comprehensive insights including sentiment, quality assessment, and SEO recommendations"
            />
            <FeatureCard
              icon="🔒"
              title="Secure & Fast"
              description="SSRF protection, rate limiting, and caching for quick, secure analysis"
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Built with React, Node.js, Express, and OpenAI • 
            <a 
              href="https://github.com" 
              className="text-primary-600 hover:text-primary-700 ml-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Source
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}

export default App;
