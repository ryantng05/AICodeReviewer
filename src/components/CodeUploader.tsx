'use client';

import { useState, useCallback } from 'react';
import { CodeFile } from '@/types';

interface CodeUploaderProps {
  onReview: (files: CodeFile[], deterministic: boolean) => void;
  isLoading: boolean;
}

export default function CodeUploader({ onReview, isLoading }: CodeUploaderProps) {
  const [files, setFiles] = useState<CodeFile[]>([]);
  const [deterministic, setDeterministic] = useState(false);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList) return;

    const newFiles: CodeFile[] = [];
    
    Array.from(fileList).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const newFile: CodeFile = {
          name: file.name,
          content,
          language: 'javascript' // Will be detected by the API
        };
        
        setFiles(prev => [...prev, newFile]);
      };
      reader.readAsText(file);
    });
  }, []);

  const handlePasteCode = useCallback(() => {
    const code = prompt('Paste your code here:');
    if (code) {
      const newFile: CodeFile = {
        name: 'pasted-code.txt',
        content: code,
        language: 'javascript'
      };
      setFiles(prev => [...prev, newFile]);
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleReview = useCallback(() => {
    if (files.length > 0) {
      onReview(files, deterministic);
    }
  }, [files, deterministic, onReview]);

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
        Upload Your Code
      </h2>

      <div className="space-y-6">
        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Upload Files
          </label>
          <input
            type="file"
            multiple
            accept=".js,.ts,.jsx,.tsx,.py,.java,.txt"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-gray-700 dark:file:text-gray-300"
          />
        </div>

        {/* Paste Code */}
        <div>
          <button
            onClick={handlePasteCode}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            Or Paste Code
          </button>
        </div>

        {/* Deterministic Mode */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="deterministic"
            checked={deterministic}
            onChange={(e) => setDeterministic(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="deterministic" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
            Deterministic mode (temperature=0) - for consistent results
          </label>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
              Files to Review ({files.length})
            </h3>
            <div className="space-y-2">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {file.name}
                    </span>
                    <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                      ({file.content.length} characters)
                    </span>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={handleReview}
            disabled={files.length === 0 || isLoading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            {isLoading ? 'Reviewing...' : 'Review Code'}
          </button>
          
          {files.length > 0 && (
            <button
              onClick={clearFiles}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

