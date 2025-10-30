'use client';

import { useState } from 'react';
import { CodeReviewResult } from '@/types';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';

interface CodeReviewResultsProps {
  result: CodeReviewResult & {
    staticAnalysis?: {
      complexity: number;
      issues: string[];
      suggestions: string[];
    };
    language?: string;
    confidence?: number;
  };
}

export default function CodeReviewResults({ result }: CodeReviewResultsProps) {
  const [activeTab, setActiveTab] = useState<'summary' | 'issues' | 'complexity' | 'refactors' | 'tests'>('summary');

  const downloadPatch = () => {
    const zip = new JSZip();
    
    // Add refactored code files
    result.refactors.forEach((refactor, index) => {
      const filename = `refactor_${index + 1}.patch`;
      const patchContent = `--- ${refactor.location}
+++ ${refactor.location}
@@ -1,1 +1,1 @@
-${refactor.before}
+${refactor.after}
`;
      zip.file(filename, patchContent);
    });

    // Add test files
    result.tests.forEach((test) => {
      zip.file(test.filename, test.contents);
    });

    zip.generateAsync({ type: 'blob' }).then((content) => {
      saveAs(content, 'code-review-patch.zip');
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900';
      case 'high': return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900';
      case 'low': return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900';
      default: return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'bug': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900';
      case 'security': return 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900';
      case 'performance': return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900';
      case 'style': return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900';
      case 'maintainability': return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900';
      case 'best-practice': return 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900';
      default: return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              Code Review Results
            </h2>
            {result.language && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Language: {result.language} 
                {result.confidence && ` (${Math.round(result.confidence * 100)}% confidence)`}
              </p>
            )}
          </div>
          <button
            onClick={downloadPatch}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
          >
            Download Patch & Tests
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'summary', label: 'Summary' },
            { id: 'issues', label: `Issues (${result.issues.length})` },
            { id: 'complexity', label: `Complexity (${result.complexity.length})` },
            { id: 'refactors', label: `Refactors (${result.refactors.length})` },
            { id: 'tests', label: `Tests (${result.tests.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'summary' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                Review Summary
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {result.summary}
              </p>
            </div>

            {result.staticAnalysis && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 dark:text-white mb-2">
                    Static Analysis
                  </h4>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Complexity Score: {result.staticAnalysis.complexity}
                    </p>
                    {result.staticAnalysis.issues.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Issues Found:</p>
                        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          {result.staticAnalysis.issues.map((issue, index) => (
                            <li key={index}>• {issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {result.staticAnalysis.suggestions.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Suggestions:</p>
                        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          {result.staticAnalysis.suggestions.map((suggestion, index) => (
                            <li key={index}>• {suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'issues' && (
          <div className="space-y-4">
            {result.issues.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No issues found! Great job! 🎉
              </p>
            ) : (
              result.issues.map((issue, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                        {issue.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(issue.type)}`}>
                        {issue.type.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {issue.file}:{issue.line}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">{issue.explanation}</p>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded p-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Suggested Fix:</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{issue.fix}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'complexity' && (
          <div className="space-y-4">
            {result.complexity.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No complexity analysis available
              </p>
            ) : (
              result.complexity.map((item, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">{item.fn}</h4>
                  <div className="grid grid-cols-2 gap-4 mb-2">
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Time Complexity:</span>
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{item.est_time}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Space Complexity:</span>
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{item.est_space}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.rationale}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'refactors' && (
          <div className="space-y-4">
            {result.refactors.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No refactoring suggestions available
              </p>
            ) : (
              result.refactors.map((refactor, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">{refactor.location}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Before:</p>
                      <pre className="bg-red-50 dark:bg-red-900/20 p-3 rounded text-sm overflow-x-auto">
                        <code>{refactor.before}</code>
                      </pre>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">After:</p>
                      <pre className="bg-green-50 dark:bg-green-900/20 p-3 rounded text-sm overflow-x-auto">
                        <code>{refactor.after}</code>
                      </pre>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{refactor.rationale}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-4">
            {result.tests.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No test suggestions available
              </p>
            ) : (
              result.tests.map((test, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">{test.filename}</h4>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
                      {test.framework}
                    </span>
                  </div>
                  <pre className="bg-gray-50 dark:bg-gray-700 p-3 rounded text-sm overflow-x-auto">
                    <code>{test.contents}</code>
                  </pre>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

