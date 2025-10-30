export interface CodeReviewIssue {
  type: 'bug' | 'performance' | 'security' | 'style' | 'maintainability' | 'best-practice';
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line: number;
  explanation: string;
  fix: string;
}

export interface CodeComplexity {
  fn: string;
  est_time: string;
  est_space: string;
  rationale: string;
}

export interface CodeRefactor {
  location: string;
  before: string;
  after: string;
  rationale: string;
}

export interface CodeTest {
  framework: string;
  filename: string;
  contents: string;
}

export interface CodeReviewResult {
  summary: string;
  issues: CodeReviewIssue[];
  complexity: CodeComplexity[];
  refactors: CodeRefactor[];
  tests: CodeTest[];
}

export interface CodeFile {
  name: string;
  content: string;
  language: string;
}

export type SupportedLanguage = 'python' | 'javascript' | 'typescript' | 'java';

export interface LanguageDetectionResult {
  language: SupportedLanguage;
  confidence: number;
}

