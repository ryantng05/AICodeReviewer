import { SupportedLanguage } from '@/types';

export interface StaticAnalysisResult {
  complexity: number;
  issues: string[];
  suggestions: string[];
}

export function analyzeCode(content: string, language: SupportedLanguage): StaticAnalysisResult {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let complexity = 0;

  switch (language) {
    case 'python':
      return analyzePython(content);
    case 'javascript':
    case 'typescript':
      return analyzeJavaScript(content);
    case 'java':
      return analyzeJava(content);
    default:
      return { complexity: 0, issues: [], suggestions: [] };
  }
}

function analyzePython(content: string): StaticAnalysisResult {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let complexity = 0;

  // Count function definitions
  const functionCount = (content.match(/def\s+\w+/g) || []).length;
  complexity += functionCount;

  // Check for long functions (more than 20 lines)
  const functions = content.split('def ');
  functions.forEach((func, index) => {
    if (index === 0) return; // Skip the part before first function
    const lines = func.split('\n').length;
    if (lines > 20) {
      issues.push(`Function starting at line ${index} is too long (${lines} lines)`);
      suggestions.push('Consider breaking down long functions into smaller, more focused functions');
    }
  });

  // Check for nested loops
  const nestedLoops = content.match(/for\s+.*:\s*\n.*for\s+.*:/g);
  if (nestedLoops) {
    issues.push('Nested loops detected - consider optimization');
    suggestions.push('Consider using list comprehensions or built-in functions to reduce nesting');
  }

  // Check for missing docstrings
  const functionsWithoutDocstrings = content.match(/def\s+\w+\([^)]*\):\s*\n(?!\s*""")/g);
  if (functionsWithoutDocstrings) {
    issues.push('Some functions are missing docstrings');
    suggestions.push('Add docstrings to improve code documentation');
  }

  return { complexity, issues, suggestions };
}

function analyzeJavaScript(content: string): StaticAnalysisResult {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let complexity = 0;

  // Count function definitions
  const functionCount = (content.match(/function\s+\w+|const\s+\w+\s*=\s*\(|let\s+\w+\s*=\s*\(|var\s+\w+\s*=\s*\(/g) || []).length;
  complexity += functionCount;

  // Check for var usage
  const varUsage = content.match(/\bvar\s+/g);
  if (varUsage) {
    issues.push('var declarations found - consider using let or const');
    suggestions.push('Replace var with let or const for better block scoping');
  }

  // Check for == instead of ===
  const looseEquality = content.match(/==(?!\s*[=])/g);
  if (looseEquality) {
    issues.push('Loose equality (==) found - consider using strict equality (===)');
    suggestions.push('Use === for strict equality comparisons');
  }

  // Check for console.log statements
  const consoleLogs = content.match(/console\.log\(/g);
  if (consoleLogs) {
    issues.push('console.log statements found in production code');
    suggestions.push('Remove or replace console.log statements with proper logging');
  }

  // Check for missing semicolons
  const lines = content.split('\n');
  let missingSemicolons = 0;
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') && 
        !trimmed.startsWith('//') && !trimmed.startsWith('*') && !trimmed.startsWith('if') && 
        !trimmed.startsWith('for') && !trimmed.startsWith('while') && !trimmed.startsWith('function')) {
      missingSemicolons++;
    }
  });

  if (missingSemicolons > 5) {
    issues.push('Multiple lines missing semicolons');
    suggestions.push('Add semicolons to the end of statements for consistency');
  }

  return { complexity, issues, suggestions };
}

function analyzeJava(content: string): StaticAnalysisResult {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let complexity = 0;

  // Count method definitions
  const methodCount = (content.match(/public\s+\w+\s+\w+\s*\(|private\s+\w+\s+\w+\s*\(|protected\s+\w+\s+\w+\s*\(/g) || []).length;
  complexity += methodCount;

  // Check for magic numbers
  const magicNumbers = content.match(/\b\d{2,}\b/g);
  if (magicNumbers) {
    issues.push('Magic numbers found - consider using named constants');
    suggestions.push('Replace magic numbers with named constants for better readability');
  }

  // Check for long parameter lists
  const methods = content.match(/\w+\s+\w+\s*\([^)]*\)/g);
  methods?.forEach(method => {
    const params = method.match(/,/g);
    if (params && params.length > 4) {
      issues.push('Method with many parameters found');
      suggestions.push('Consider using parameter objects or builder pattern for methods with many parameters');
    }
  });

  // Check for missing access modifiers
  const methodsWithoutAccess = content.match(/^\s*\w+\s+\w+\s*\(/gm);
  if (methodsWithoutAccess) {
    issues.push('Some methods are missing access modifiers');
    suggestions.push('Add explicit access modifiers (public, private, protected) to methods');
  }

  return { complexity, issues, suggestions };
}

