import { SupportedLanguage, LanguageDetectionResult } from '@/types';

export function detectLanguage(filename: string, content: string): LanguageDetectionResult {
  // First check by file extension
  const extension = filename.split('.').pop()?.toLowerCase();
  
  const extensionMap: Record<string, SupportedLanguage> = {
    'py': 'python',
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'java': 'java'
  };

  if (extension && extensionMap[extension]) {
    return {
      language: extensionMap[extension],
      confidence: 0.9
    };
  }

  // Fallback to content analysis
  const contentLower = content.toLowerCase();
  
  // Python detection
  if (contentLower.includes('def ') || contentLower.includes('import ') || contentLower.includes('class ')) {
    return { language: 'python', confidence: 0.8 };
  }
  
  // JavaScript/TypeScript detection
  if (contentLower.includes('function ') || contentLower.includes('const ') || contentLower.includes('let ')) {
    if (contentLower.includes('interface ') || contentLower.includes('type ') || contentLower.includes(': ')) {
      return { language: 'typescript', confidence: 0.7 };
    }
    return { language: 'javascript', confidence: 0.7 };
  }
  
  // Java detection
  if (contentLower.includes('public class ') || contentLower.includes('private ') || contentLower.includes('public static void main')) {
    return { language: 'java', confidence: 0.8 };
  }

  // Default to JavaScript if no clear indicators
  return { language: 'javascript', confidence: 0.3 };
}

