import OpenAI from 'openai';
import { CodeReviewResult, CodeFile, SupportedLanguage } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateCodeReview(
  files: CodeFile[],
  language: SupportedLanguage,
  deterministic: boolean = false
): Promise<CodeReviewResult> {
  const systemPrompt = `You are an expert code reviewer. Analyze the provided code and return a structured JSON response with the following format:

{
  "summary": "Brief overview of the code quality and main findings",
  "issues": [
    {
      "type": "bug|performance|security|style|maintainability|best-practice",
      "severity": "low|medium|high|critical",
      "file": "filename",
      "line": line_number,
      "explanation": "Detailed explanation of the issue",
      "fix": "Specific code fix or improvement suggestion"
    }
  ],
  "complexity": [
    {
      "fn": "function_name",
      "est_time": "O(n) or similar complexity notation",
      "est_space": "O(1) or similar space complexity",
      "rationale": "Explanation of complexity analysis"
    }
  ],
  "refactors": [
    {
      "location": "file:line_range",
      "before": "original code snippet",
      "after": "improved code snippet",
      "rationale": "Why this refactor improves the code"
    }
  ],
  "tests": [
    {
      "framework": "jest|pytest|junit|etc",
      "filename": "test_filename",
      "contents": "complete test code"
    }
  ]
}

Focus on:
- Code quality and best practices
- Performance optimizations
- Security vulnerabilities
- Maintainability improvements
- Test coverage suggestions
- Code complexity analysis

Be thorough but concise. Provide actionable feedback.`;

  const userPrompt = `Please review this ${language} code:

${files.map(file => `File: ${file.name}\n\`\`\`${file.language}\n${file.content}\n\`\`\``).join('\n\n')}

Return only the JSON response, no additional text.`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: deterministic ? 0 : 0.7,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    return JSON.parse(content) as CodeReviewResult;
  } catch (error) {
    console.error('Error generating code review:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        throw new Error('Invalid or missing OpenAI API key. Please check your configuration.');
      } else if (error.message.includes('quota') || error.message.includes('billing')) {
        throw new Error('OpenAI API quota exceeded. Please check your usage limits at https://platform.openai.com/usage or add a payment method at https://platform.openai.com/settings/organization/billing');
      } else if (error.message.includes('rate limit')) {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.');
      } else if (error.message.includes('invalid model') || error.message.includes('model ID')) {
        throw new Error('Invalid OpenAI model. Please check your OPENAI_MODEL environment variable. Available models: gpt-4o-mini, gpt-4o, gpt-4-turbo, gpt-3.5-turbo');
      } else {
        throw new Error(`OpenAI API error: ${error.message}`);
      }
    }
    
    throw new Error('Failed to generate code review. Please try again.');
  }
}

