# ClarityAI Quick Start

## 🚀 Get Running in 3 Steps

### 1. Install
```bash
npm install
```

### 2. Configure (Optional)
```bash
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY if you have one
```

### 3. Run
```bash
npm run dev
```

Then open: **http://localhost:3000**

---

## 📝 Basic Usage

1. **Paste your code or error message** into the text area
2. **Click "Explain"** to get an analysis
3. **Use feedback buttons** to refine the explanation:
   - 😕 I'm confused → Simpler explanation
   - 📚 More detail → Deeper technical details
   - 🔄 Analogy → Real-world comparison
   - 💡 Example → Concrete example
   - ✅ Got it → Mark as understood

---

## 🔧 Common Commands

```bash
# Development (auto-reload on changes)
npm run dev

# Production
npm start

# Check health
curl http://localhost:3000/api/health
```

---

## 🌐 API Quick Reference

### Explain Content
```bash
curl -X POST http://localhost:3000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"content": "your code here", "contentType": "auto"}'
```

### Submit Feedback
```bash
curl -X POST http://localhost:3000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "your-session-id", "feedbackType": "confused"}'
```

### Complete Onboarding
```bash
curl -X POST http://localhost:3000/api/onboarding \
  -H "Content-Type: application/json" \
  -d '{"selfRatedSkill": "beginner", "familiarity": 5, "goal": "Learn debugging"}'
```

### Get Progress
```bash
curl http://localhost:3000/api/session/YOUR_SESSION_ID/progress
```

---

## 🎯 Supported Content Types

- **Code**: JavaScript, Python, Java, Go, Rust, C#, SQL, HTML
- **Errors**: Stack traces, error messages, exceptions
- **Documentation**: API docs, README files, tutorials
- **Configuration**: .env files, JSON configs, YAML files

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `OPENAI_API_KEY` | - | OpenAI API key (optional) |
| `NODE_ENV` | development | Environment mode |
| `MAX_CONTENT_LENGTH` | 50000 | Max input characters |
| `RATE_LIMIT_MAX_REQUESTS` | 100 | Max requests per window |

---

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Change port in .env
echo "PORT=8080" >> .env
```

**OpenAI not working?**
- Check your API key in `.env`
- App will use local fallback if OpenAI fails

**Session not found?**
```javascript
// Clear session in browser console
localStorage.removeItem('clarityai_session_id');
```

---

## 📚 More Information

- Full setup guide: `SETUP.md`
- API documentation: `README.md`
- Improvements log: `IMPROVEMENTS.md`
- Requirements: `requirements.md`
- Design docs: `design.md`

---

## 💡 Tips

- Complete onboarding first for personalized explanations
- Use feedback buttons to train the system to your level
- Try different content types to see semantic analysis
- Check progress section to track your learning journey

---

**Need help?** Check the troubleshooting section in `SETUP.md`
