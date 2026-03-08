# ClarityAI (Phase 1 + Phase 2 Starter)

A working implementation of the ClarityAI Adaptive Learning Copilot described in `design.md` and `requirements.md`, including core MVP and initial Phase 2 adaptive features.

## What this build includes

- Basic code analysis and explanation
- Basic error message analysis
- Documentation and configuration input analysis
- Semantic extraction for docs/config: API endpoints, parameter hints, prerequisites, config key impacts
- Simple web interface for input and output
- Conversation history in the UI
- Session-aware skill level detection (`beginner`, `intermediate`, `advanced`)
- Onboarding-based skill assessment (self rating + familiarity + learning goal)
- Per-session progress tracking (mastery score, milestones, interaction counters)
- Real-time feedback processing (`confused`, `more_detail`, `analogy`, `example`, `understood`)
- Language-specific guidance (idioms, pitfalls, debugging tips) for JavaScript, Python, Java, Go, Rust, and C#
- Optional OpenAI-powered explanation (falls back to local explainer)
- Security features: rate limiting, input validation, CSP headers
- Automatic session cleanup

## Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn

## Quick Start

1. Clone the repository and navigate to the project directory

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your `OPENAI_API_KEY` if you want AI-powered explanations

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser:
   ```
   http://localhost:3000
   ```

## Production Deployment

1. Set environment variables:
   ```bash
   export NODE_ENV=production
   export PORT=3000
   export OPENAI_API_KEY=your_key_here
   ```

2. Start the server:
   ```bash
   npm start
   ```

## Environment Variables

See `.env.example` for all available configuration options:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment mode (development/production)
- `OPENAI_API_KEY` - OpenAI API key (optional, falls back to local explanations)
- `OPENAI_MODEL` - OpenAI model to use (default: gpt-4o-mini)
- `MAX_CONTENT_LENGTH` - Maximum input length (default: 50000)
- `RATE_LIMIT_WINDOW_MS` - Rate limit window in milliseconds (default: 900000)
- `RATE_LIMIT_MAX_REQUESTS` - Max requests per window (default: 100)
- `SESSION_CLEANUP_INTERVAL_MS` - Session cleanup interval (default: 3600000)
- `SESSION_MAX_AGE_MS` - Session expiration time (default: 86400000)

## API Documentation

### Health Check

**GET** `/api/health`

Returns server status.

### Explain Content

**POST** `/api/explain`

Analyzes and explains code, errors, documentation, or configuration.

Request body:
```json
{
  "content": "your code or error message here",
  "contentType": "auto",
  "sessionId": "optional-session-id",
  "feedbackType": "optional-feedback"
}
```

Parameters:
- `content` (required): The content to analyze (max 50,000 characters)
- `contentType` (optional): `auto` | `code` | `error` | `documentation` | `config`
- `sessionId` (optional): Session ID for continuity
- `feedbackType` (optional): `confused` | `more_detail` | `analogy` | `example` | `understood`

Response:
```json
{
  "session": {
    "sessionId": "uuid",
    "skillLevel": "intermediate"
  },
  "progress": { ... },
  "analysis": { ... },
  "explanation": {
    "summary": "...",
    "breakdown": [...],
    "solutionSteps": [...],
    "learningTip": "...",
    "source": "openai" | "local-fallback"
  }
}
```

### Submit Feedback

**POST** `/api/feedback`

Adjusts the previous explanation based on user feedback.

Request body:
```json
{
  "sessionId": "required-session-id",
  "feedbackType": "confused"
}
```

Parameters:
- `sessionId` (required): Your session ID
- `feedbackType` (required): `confused` | `more_detail` | `analogy` | `example` | `understood`

### Complete Onboarding

**POST** `/api/onboarding`

Sets initial skill level and learning preferences.

Request body:
```json
{
  "sessionId": "optional-session-id",
  "selfRatedSkill": "beginner",
  "familiarity": 5,
  "goal": "Learn debugging fundamentals"
}
```

Parameters:
- `sessionId` (optional): Session ID
- `selfRatedSkill` (optional): `beginner` | `intermediate` | `advanced`
- `familiarity` (optional): Number 1-10
- `goal` (optional): Learning goal (max 500 characters)

### Get Progress

**GET** `/api/session/:sessionId/progress`

Returns session progress, skill level, and milestones.

## Project Structure

```
.
├── public/              # Frontend files
│   ├── index.html      # Main UI
│   ├── app.js          # Frontend logic
│   └── styles.css      # Styling
├── src/                # Backend modules
│   ├── contentAnalyzer.js      # Input analysis
│   ├── explanationEngine.js    # Explanation generation
│   ├── skillDetector.js        # Skill assessment
│   ├── feedbackProcessor.js    # Feedback handling
│   ├── sessionStore.js         # Session management
│   ├── progressTracker.js      # Progress tracking
│   └── languageGuidance.js     # Language-specific tips
├── server.js           # Express server
├── package.json        # Dependencies
└── .env.example        # Environment template
```

## Security Features

- Rate limiting (100 requests per 15 minutes by default)
- Input validation and sanitization
- Content Security Policy headers
- Request size limits
- Session expiration and cleanup

## Troubleshooting

**Issue**: Server won't start
- Check if port 3000 is already in use
- Verify Node.js version (18+)
- Run `npm install` to ensure dependencies are installed

**Issue**: OpenAI integration not working
- Verify `OPENAI_API_KEY` is set correctly in `.env`
- Check API key has sufficient credits
- Review server logs for error messages
- The app will fall back to local explanations if OpenAI fails

**Issue**: Rate limit errors
- Adjust `RATE_LIMIT_MAX_REQUESTS` in `.env`
- Wait 15 minutes for the rate limit window to reset

## Contributing

See `requirements.md` and `design.md` for feature specifications and architecture details.
