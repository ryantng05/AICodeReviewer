import { NextRequest, NextResponse } from 'next/server';
import { generateCodeReview } from '@/lib/openai';
import { detectLanguage } from '@/lib/languageDetection';
import { analyzeCode } from '@/lib/staticAnalysis';
import { CodeFile } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in your environment variables.' },
        { status: 500 }
      );
    }

    const { files, deterministic = false } = await request.json();

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // Validate files
    const codeFiles: CodeFile[] = files.map((file: any) => {
      if (!file.name || !file.content) {
        throw new Error('Invalid file format');
      }
      return {
        name: file.name,
        content: file.content,
        language: file.language || 'javascript'
      };
    });

    // Detect language for the first file (assuming all files are the same language)
    const firstFile = codeFiles[0];
    const languageDetection = detectLanguage(firstFile.name, firstFile.content);
    
    // Update all files with detected language
    codeFiles.forEach(file => {
      file.language = languageDetection.language;
    });

    // Perform static analysis
    const staticAnalysis = analyzeCode(firstFile.content, languageDetection.language);

    // Generate AI code review
    const aiReview = await generateCodeReview(codeFiles, languageDetection.language, deterministic);

    // Combine static analysis with AI review
    const combinedReview = {
      ...aiReview,
      staticAnalysis: {
        complexity: staticAnalysis.complexity,
        issues: staticAnalysis.issues,
        suggestions: staticAnalysis.suggestions
      },
      language: languageDetection.language,
      confidence: languageDetection.confidence
    };

    return NextResponse.json(combinedReview);
  } catch (error) {
    console.error('Error in review API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to process code review: ${errorMessage}` },
      { status: 500 }
    );
  }
}

