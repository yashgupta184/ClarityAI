# ClarityAI Setup Guide

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `express` - Web server framework
- `helmet` - Security middleware
- `dotenv` - Environment variable management

### 2. Configure Environment (Optional)

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` to customize settings:

```env
# Required for AI-powered explanations
OPENAI_API_KEY=sk-your-key-here

# Optional customizations
PORT=3000
NODE_ENV=development
OPENAI_MODEL=gpt-4o-mini
```

**Note**: If you don't set `OPENAI_API_KEY`, the app will use local fallback explanations.

### 3. Start the Server

For development (with auto-reload):
```bash
npm run dev
```

For production:
```bash
npm start
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## First Time Usage

1. **Complete Onboarding** (optional but recommended)
   - Select your skill level
   - Rate your familiarity (1-10)
   - Set a learning goal

2. **Submit Content**
   - Paste code, error messages, documentation, or config files
   - Select content type or use "Auto Detect"
   - Click "Explain"

3. **Provide Feedback**
   - Use feedback buttons to refine explanations:
     - "I'm confused" - Get simpler explanation
     - "More detail" - Get deeper technical details
     - "Analogy" - Get real-world comparison
     - "Example" - Get concrete example
     - "Got it" - Mark as understood

## Testing the API

### Using curl

Test the health endpoint:
```bash
curl http://localhost:3000/api/health
```

Submit code for explanation:
```bash
curl -X POST http://localhost:3000/api/explain \
  -H "Content-Type: application/json" \
  -d '{
    "content": "function add(a, b) { return a + b; }",
    "contentType": "code"
  }'
```

### Using Postman or Insomnia

Import these endpoints:
- GET `http://localhost:3000/api/health`
- POST `http://localhost:3000/api/explain`
- POST `http://localhost:3000/api/feedback`
- POST `http://localhost:3000/api/onboarding`
- GET `http://localhost:3000/api/session/:sessionId/progress`

## Troubleshooting

### Port Already in Use

If port 3000 is taken, change it in `.env`:
```env
PORT=8080
```

### OpenAI API Errors

Check your API key:
```bash
# Test if key is loaded
node -e "require('dotenv').config(); console.log(process.env.OPENAI_API_KEY ? 'Key loaded' : 'No key');"
```

Common issues:
- Invalid API key format
- Insufficient credits
- Rate limits exceeded

The app will automatically fall back to local explanations if OpenAI fails.

### Session Not Found

Sessions are stored in memory and expire after 24 hours. Clear your browser's localStorage to start fresh:

```javascript
// In browser console
localStorage.removeItem('clarityai_session_id');
```

## Development Tips

### Watch Mode

The `npm run dev` command uses Node's `--watch` flag to auto-reload on file changes.

### Logging

Set `NODE_ENV=development` to see detailed error messages in API responses.

### Rate Limiting

During development, you can increase rate limits in `.env`:
```env
RATE_LIMIT_MAX_REQUESTS=1000
```

### Session Management

Adjust session expiration:
```env
SESSION_MAX_AGE_MS=86400000  # 24 hours in milliseconds
```

## Next Steps

- Review `requirements.md` for feature specifications
- Check `design.md` for architecture details
- Explore the API documentation in `README.md`
- Consider adding tests (see Phase 3 requirements)
