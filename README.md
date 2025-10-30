# AI Code Reviewer

An intelligent code review tool powered by AI that provides detailed feedback on code quality, performance, security, and best practices.

## Features

### Core Features (MVP)
- **Code Upload & Paste**: Upload multiple files or paste code snippets
- **Language Detection**: Automatic detection of Python, JavaScript/TypeScript, and Java
- **Structured Review**: Comprehensive JSON output with:
  - Summary of findings
  - Detailed issues with severity levels
  - Complexity analysis
  - Refactoring suggestions
  - Test recommendations
- **Static Analysis**: Lightweight AST/regex-based analysis before AI review
- **Download Support**: Export patches and test files as ZIP
- **Deterministic Mode**: Consistent results for demos (temperature=0)

### Technology Stack
- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **API**: Next.js Route Handlers (server-only)
- **LLM**: OpenAI-compatible SDK (configurable model/provider)
- **Storage**: In-memory (MVP) - easily extensible to S3
- **Analysis**: Custom static analysis heuristics

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-code-reviewer
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory:
```bash
touch .env.local
```

Edit `.env.local` and add your OpenAI API key:
```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

**Important**: 
- Get your OpenAI API key from [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- Replace `your_openai_api_key_here` with your actual API key
- Never commit the `.env.local` file to version control

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Upload Code**: Use the file uploader to select multiple code files, or click "Paste Code" to input code directly
2. **Configure Options**: Toggle deterministic mode for consistent results
3. **Review**: Click "Review Code" to start the analysis
4. **Explore Results**: Navigate through different tabs to see:
   - Summary of findings
   - Detailed issues with fixes
   - Complexity analysis
   - Refactoring suggestions
   - Generated test code
5. **Download**: Export patches and tests as a ZIP file

## API Reference

### POST /api/review

Submit code for review.

**Request Body:**
```json
{
  "files": [
    {
      "name": "example.js",
      "content": "console.log('Hello World');",
      "language": "javascript"
    }
  ],
  "deterministic": false
}
```

**Response:**
```json
{
  "summary": "Code review summary...",
  "issues": [
    {
      "type": "best-practice",
      "severity": "medium",
      "file": "example.js",
      "line": 1,
      "explanation": "console.log should not be used in production",
      "fix": "Use a proper logging library"
    }
  ],
  "complexity": [...],
  "refactors": [...],
  "tests": [...],
  "staticAnalysis": {
    "complexity": 1,
    "issues": ["console.log found"],
    "suggestions": ["Remove console.log statements"]
  },
  "language": "javascript",
  "confidence": 0.9
}
```

## Configuration

### Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `OPENAI_MODEL`: Model to use (default: gpt-4o-mini)
- `OPENAI_BASE_URL`: Custom API endpoint for OpenAI-compatible providers

### Supported Languages

- **Python**: .py files
- **JavaScript**: .js, .jsx files  
- **TypeScript**: .ts, .tsx files
- **Java**: .java files

## Architecture

```
src/
├── app/
│   ├── api/review/route.ts    # API endpoint
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main page
├── components/
│   ├── CodeUploader.tsx       # File upload component
│   └── CodeReviewResults.tsx  # Results display
├── lib/
│   ├── languageDetection.ts   # Language detection
│   ├── openai.ts             # OpenAI integration
│   └── staticAnalysis.ts     # Static analysis
└── types/
    └── index.ts              # TypeScript definitions
```

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

### Adding New Languages

1. Update `SupportedLanguage` type in `src/types/index.ts`
2. Add detection logic in `src/lib/languageDetection.ts`
3. Add analysis rules in `src/lib/staticAnalysis.ts`

### Extending Static Analysis

Add new analysis rules in `src/lib/staticAnalysis.ts` for each supported language. The analysis runs before AI review to provide grounded insights.

## Deployment

The app is designed for easy deployment on Vercel, Netlify, or any platform supporting Next.js:

1. Build the project: `npm run build`
2. Deploy the `.next` folder
3. Set environment variables in your deployment platform

## Future Enhancements (Phase 2)

- Repository scanning
- SARIF export
- PR comment integration
- Multi-file context window
- CI/CD hooks
- S3 storage integration
- Additional language support

## Troubleshooting

### Common Issues

**"Failed to generate code review" Error**
- Make sure you have set up your OpenAI API key in `.env.local`
- Verify your API key is valid and has sufficient credits
- Check that the API key has the necessary permissions

**"OpenAI API key not configured" Error**
- Run `npm run setup` to create the environment file
- Add your OpenAI API key to the `.env.local` file
- Restart the development server after adding the API key

**Rate Limit Errors**
- You may have exceeded your OpenAI API rate limits
- Wait a few minutes and try again
- Consider upgrading your OpenAI plan if you need higher limits

**Invalid File Format Errors**
- Make sure you're uploading supported file types (.js, .ts, .jsx, .tsx, .py, .java, .txt)
- Check that the files contain valid code

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

