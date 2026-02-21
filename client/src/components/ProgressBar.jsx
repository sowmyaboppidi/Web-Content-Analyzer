import React from 'react';

const steps = [
  { id: 'scraping', label: 'Scraping' },
  { id: 'processing', label: 'Processing' },
  { id: 'analyzing', label: 'Analyzing' },
];

export default function ProgressBar({ currentStep }) {
  const currentIndex = steps.findIndex(step => step.id === currentStep);

  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between mb-2">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  index <= currentIndex
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {index < currentIndex ? (
                  // Checkmark for completed steps
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`mt-2 text-sm font-medium ${
                  index <= currentIndex ? 'text-primary-600' : 'text-gray-500'
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 rounded transition-all ${
                  index < currentIndex ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Progress message */}
      {currentStep && (
        <div className="text-center mt-4">
          <p className="text-gray-600">
            {currentStep === 'scraping' && 'Fetching web page content...'}
            {currentStep === 'processing' && 'Extracting and cleaning content...'}
            {currentStep === 'analyzing' && 'Generating AI-powered insights...'}
          </p>
        </div>
      )}
    </div>
  );
}
