import React from 'react';
import ReportSection from './ReportSection';

export default function AnalysisReport({ data }) {
  const { analysis, extracted } = data;

  if (!analysis) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="border-b border-gray-200 pb-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Analysis Report
          </h2>
          <p className="text-gray-600">{analysis.source?.url}</p>
          {analysis.source?.title && (
            <h3 className="text-xl font-semibold text-gray-700 mt-3">
              {analysis.source.title}
            </h3>
          )}
          {analysis.source?.metaDescription && (
            <p className="text-gray-600 mt-2 italic">
              {analysis.source.metaDescription}
            </p>
          )}
        </div>

        {/* Quick Stats */}
        {extracted && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <StatCard label="Words" value={extracted.wordCount} />
            <StatCard label="Reading Time" value={extracted.readingTimeEstimate} />
            <StatCard label="Headings" value={extracted.headingsCount} />
            <StatCard label="Links" value={extracted.linksCount} />
          </div>
        )}

        {/* Warning if fallback */}
        {analysis._warning && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ {analysis._warning}
            </p>
          </div>
        )}
      </div>

      {/* Executive Summary */}
      <ReportSection title="Executive Summary" defaultOpen={true} icon="📋">
        <p className="text-gray-700 leading-relaxed">{analysis.executiveSummary}</p>
      </ReportSection>

      {/* Key Points */}
      {analysis.keyPoints && analysis.keyPoints.length > 0 && (
        <ReportSection title="Key Points" defaultOpen={true} icon="🔑">
          <ul className="space-y-2">
            {analysis.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                <span className="text-gray-700">{point}</span>
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      {/* Topics and Themes */}
      {analysis.topicsAndThemes && analysis.topicsAndThemes.length > 0 && (
        <ReportSection title="Topics & Themes" icon="🎯">
          <div className="space-y-4">
            {analysis.topicsAndThemes.map((item, index) => (
              <div key={index} className="border-l-4 border-primary-400 pl-4">
                <h4 className="font-semibold text-gray-800 mb-1">{item.topic}</h4>
                <p className="text-gray-600 text-sm">{item.evidence}</p>
              </div>
            ))}
          </div>
        </ReportSection>
      )}

      {/* Content Type & Audience */}
      <ReportSection title="Content Classification" icon="📊">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Content Type</h4>
            <p className="text-gray-700 capitalize">{analysis.contentType}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Target Audience</h4>
            <p className="text-gray-700">{analysis.targetAudience}</p>
          </div>
          <div className="md:col-span-2">
            <h4 className="font-semibold text-gray-800 mb-2">Sentiment & Tone</h4>
            <p className="text-gray-700">{analysis.sentimentTone}</p>
          </div>
        </div>
      </ReportSection>

      {/* Quality Assessment */}
      {analysis.qualityAssessment && (
        <ReportSection title="Quality Assessment" icon="⭐">
          <div className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <QualityBadge label="Clarity" value={analysis.qualityAssessment.clarity} />
              <QualityBadge label="Readability" value={analysis.qualityAssessment.readability} />
              <QualityBadge label="Structure" value={analysis.qualityAssessment.structure} />
            </div>
            
            {analysis.qualityAssessment.credibilitySignals && 
             analysis.qualityAssessment.credibilitySignals.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Credibility Signals</h4>
                <ul className="space-y-1">
                  {analysis.qualityAssessment.credibilitySignals.map((signal, index) => (
                    <li key={index} className="text-gray-700 text-sm flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      {signal}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ReportSection>
      )}

      {/* SEO Insights */}
      {analysis.seoInsights && (
        <ReportSection title="SEO Insights" icon="🔍">
          <div className="space-y-3">
            <InfoRow label="Title Quality" value={analysis.seoInsights.titleQuality} />
            <InfoRow 
              label="Meta Description" 
              value={analysis.seoInsights.metaDescriptionQuality} 
            />
            <InfoRow 
              label="Heading Structure" 
              value={analysis.seoInsights.headingStructureNotes} 
            />
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <InfoRow 
                label="Internal Links" 
                value={analysis.seoInsights.internalLinksCount} 
              />
              <InfoRow 
                label="External Links" 
                value={analysis.seoInsights.externalLinksCount} 
              />
            </div>
          </div>
        </ReportSection>
      )}

      {/* Recommendations */}
      {analysis.actionableRecommendations && 
       analysis.actionableRecommendations.length > 0 && (
        <ReportSection title="Actionable Recommendations" icon="💡">
          <ul className="space-y-2">
            {analysis.actionableRecommendations.map((rec, index) => (
              <li key={index} className="flex items-start">
                <span className="text-green-500 mr-2 mt-1">→</span>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      {/* Risks and Caveats */}
      {analysis.risksAndCaveats && analysis.risksAndCaveats.length > 0 && (
        <ReportSection title="Risks & Caveats" icon="⚠️">
          <ul className="space-y-2">
            {analysis.risksAndCaveats.map((risk, index) => (
              <li key={index} className="flex items-start">
                <span className="text-yellow-600 mr-2">⚠</span>
                <span className="text-gray-700">{risk}</span>
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      {/* Reset Button */}
      <div className="text-center pt-6">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Analyze Another URL
        </button>
      </div>
    </div>
  );
}

// Helper Components
function StatCard({ label, value }) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg text-center">
      <div className="text-2xl font-bold text-primary-600">{value}</div>
      <div className="text-sm text-gray-600 mt-1">{label}</div>
    </div>
  );
}

function QualityBadge({ label, value }) {
  const colors = {
    low: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-green-100 text-green-800',
    easy: 'bg-green-100 text-green-800',
    moderate: 'bg-yellow-100 text-yellow-800',
    hard: 'bg-red-100 text-red-800',
    poor: 'bg-red-100 text-red-800',
    ok: 'bg-yellow-100 text-yellow-800',
    strong: 'bg-green-100 text-green-800',
  };

  return (
    <div className="text-center">
      <div className="text-sm text-gray-600 mb-2">{label}</div>
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[value] || 'bg-gray-100 text-gray-800'}`}>
        {value}
      </span>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-600 font-medium">{label}:</span>
      <span className="text-gray-800 text-right flex-1 ml-4">{value}</span>
    </div>
  );
}
