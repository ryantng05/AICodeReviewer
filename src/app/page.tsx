'use client';

import { useState } from 'react';
import CodeUploader from '@/components/CodeUploader';
import CodeReviewResults from '@/components/CodeReviewResults';
import { CodeFile, CodeReviewResult } from '@/types';

export default function Home() {
  const [reviewResult, setReviewResult] = useState<CodeReviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCodeReview = async (files: CodeFile[], deterministic: boolean = false) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ files, deterministic }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || `HTTP ${response.status}: Failed to generate code review`;
        throw new Error(errorMessage);
      }

      const result = await response.json();
      setReviewResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            AI Code Reviewer
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Get intelligent code reviews powered by AI. Upload your code files or paste snippets 
            to receive detailed feedback on code quality, performance, and best practices.
          </p>
        </header>

        <main className="max-w-6xl mx-auto">
          <CodeUploader 
            onReview={handleCodeReview}
            isLoading={isLoading}
          />
          
          {error && (
            <div className="mt-8 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {reviewResult && (
            <CodeReviewResults result={reviewResult} />
          )}
        </main>
      </div>
    </div>
  );
}

