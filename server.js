const express = require("express");
const helmet = require("helmet");
const dotenv = require("dotenv");

const { analyzeInput } = require("./src/contentAnalyzer");
const { generateExplanation } = require("./src/explanationEngine");
const { getOrCreateSession, getSession, updateSession, pushHistory, cleanupOldSessions } = require("./src/sessionStore");
const { assessInitialSkill, assessOnboardingSkill, adjustSkillByFeedback, getSkillProfile } = require("./src/skillDetector");
const { getFeedbackDirective } = require("./src/feedbackProcessor");
const { createInitialProgress, updateProgress } = require("./src/progressTracker");

dotenv.config();

// Validate critical environment variables
const requiredEnvVars = [];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(`Missing required environment variables: ${missingVars.join(", ")}`);
  console.error("Please check your .env file or environment configuration.");
  process.exit(1);
}

const app = express();
const port = Number(process.env.PORT || 3000);
const MAX_CONTENT_LENGTH = Number(process.env.MAX_CONTENT_LENGTH || 50000);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));

// Rate limiting (simple in-memory implementation)
const requestCounts = new Map();
const RATE_LIMIT_WINDOW = Number(process.env.RATE_LIMIT_WINDOW_MS || 900000); // 15 minutes
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 100);

app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const userRequests = requestCounts.get(ip) || [];
  const recentRequests = userRequests.filter(time => now - time < RATE_LIMIT_WINDOW);
  
  if (recentRequests.length >= RATE_LIMIT_MAX) {
    return res.status(429).json({ error: "Too many requests. Please try again later." });
  }
  
  recentRequests.push(now);
  requestCounts.set(ip, recentRequests);
  next();
});

app.use(express.json({ limit: "200kb" }));
app.use(express.static("public"));

// Cleanup old sessions periodically
const CLEANUP_INTERVAL = Number(process.env.SESSION_CLEANUP_INTERVAL_MS || 3600000); // 1 hour
setInterval(() => {
  cleanupOldSessions();
}, CLEANUP_INTERVAL);

// Input validation helper
function validateContent(content) {
  if (!content || typeof content !== "string") {
    return { valid: false, error: "Content must be a non-empty string." };
  }
  
  const trimmed = content.trim();
  if (!trimmed) {
    return { valid: false, error: "Content cannot be empty." };
  }
  
  if (trimmed.length > MAX_CONTENT_LENGTH) {
    return { valid: false, error: `Content exceeds maximum length of ${MAX_CONTENT_LENGTH} characters.` };
  }
  
  return { valid: true, content: trimmed };
}

app.get("/api/health", (_req, res) => {
  res.json({ 
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    openai: !!process.env.OPENAI_API_KEY,
  });
});

app.post("/api/onboarding", (req, res) => {
  try {
    const { sessionId, selfRatedSkill, familiarity, goal } = req.body || {};
    
    // Validate inputs
    if (goal && typeof goal === "string" && goal.length > 500) {
      return res.status(400).json({ error: "Learning goal is too long (max 500 characters)." });
    }
    
    const familiarityNum = Number(familiarity || 5);
    if (familiarityNum < 1 || familiarityNum > 10) {
      return res.status(400).json({ error: "Familiarity must be between 1 and 10." });
    }
    
    const session = getOrCreateSession(sessionId);
    const assessedSkill = assessOnboardingSkill({ selfRatedSkill, familiarity: familiarityNum, goal });

    const progress = {
      ...createInitialProgress(),
      ...(session.progress || {}),
      onboardingCompleted: true,
    };

    const updated = updateSession(session.sessionId, {
      skillLevel: assessedSkill,
      onboarding: {
        completed: true,
        goal: goal || null,
        familiarity: familiarityNum,
        selfRatedSkill: selfRatedSkill || null,
      },
      progress,
    });

    const progressed = updateProgress(updated.progress, { kind: "onboarding" });
    const finalSession = updateSession(session.sessionId, { progress: progressed });

    return res.json({
      session: {
        sessionId: finalSession.sessionId,
        skillLevel: finalSession.skillLevel,
      },
      progress: finalSession.progress,
      onboarding: finalSession.onboarding,
    });
  } catch (error) {
    console.error("Error in /api/onboarding:", error);
    return res.status(500).json({
      error: "Failed to complete onboarding.",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

app.get("/api/session/:sessionId/progress", (req, res) => {
  const { sessionId } = req.params;
  const session = getSession(sessionId);

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  return res.json({
    session: {
      sessionId: session.sessionId,
      skillLevel: session.skillLevel || "intermediate",
    },
    progress: session.progress || createInitialProgress(),
    onboarding: session.onboarding,
  });
});

app.post("/api/explain", async (req, res) => {
  try {
    const { content, contentType, sessionId, feedbackType } = req.body || {};

    const validation = validateContent(content);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const type = ["code", "error", "documentation", "config", "auto"].includes(contentType)
      ? contentType
      : "auto";

    const session = getOrCreateSession(sessionId);
    const inferredSkill = session.skillLevel || assessInitialSkill(validation.content);
    const feedbackDirective = getFeedbackDirective(feedbackType);
    const analysis = analyzeInput(validation.content, type);
    const explanation = await generateExplanation(analysis, {
      skillProfile: getSkillProfile(inferredSkill),
      feedbackDirective,
      recentContext: session.history.slice(0, 3),
    });

    const nextProgress = updateProgress(session.progress, {
      kind: "explain",
      detectedType: analysis.detectedType,
    });

    updateSession(session.sessionId, {
      skillLevel: inferredSkill,
      lastInput: validation.content,
      lastAnalysis: analysis,
      lastExplanation: explanation,
      lastFeedback: feedbackType || null,
      progress: nextProgress,
    });

    const finalSession = pushHistory(session.sessionId, {
      content: validation.content,
      contentType: type,
      analysis,
      explanation,
      feedbackType: feedbackType || null,
      createdAt: new Date().toISOString(),
    });

    return res.json({
      session: {
        sessionId: session.sessionId,
        skillLevel: inferredSkill,
      },
      progress: finalSession.progress,
      analysis,
      explanation,
    });
  } catch (error) {
    console.error("Error in /api/explain:", error);
    return res.status(500).json({
      error: "Failed to generate explanation. Please try again.",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

app.post("/api/feedback", async (req, res) => {
  try {
    const { sessionId, feedbackType } = req.body || {};
    const allowedFeedback = ["confused", "more_detail", "analogy", "example", "understood"];

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId is required." });
    }

    if (!allowedFeedback.includes(feedbackType)) {
      return res.status(400).json({ error: "Invalid feedbackType. Must be one of: " + allowedFeedback.join(", ") });
    }

    const session = getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found. Please submit content first." });
    }

    if (!session.lastAnalysis || !session.lastInput) {
      return res.status(400).json({ error: "No previous explanation found for this session." });
    }

    const updatedSkill = adjustSkillByFeedback(session.skillLevel, feedbackType);
    const feedbackDirective = getFeedbackDirective(feedbackType);

    const explanation = await generateExplanation(session.lastAnalysis, {
      skillProfile: getSkillProfile(updatedSkill),
      feedbackDirective,
      recentContext: session.history.slice(0, 3),
    });

    const nextProgress = updateProgress(session.progress, {
      kind: "feedback",
      feedbackType,
    });

    updateSession(sessionId, {
      skillLevel: updatedSkill,
      lastExplanation: explanation,
      lastFeedback: feedbackType,
      progress: nextProgress,
    });

    const finalSession = pushHistory(sessionId, {
      content: session.lastInput,
      contentType: "feedback",
      analysis: session.lastAnalysis,
      explanation,
      feedbackType,
      createdAt: new Date().toISOString(),
    });

    return res.json({
      session: {
        sessionId,
        skillLevel: updatedSkill,
      },
      progress: finalSession.progress,
      analysis: session.lastAnalysis,
      explanation,
      feedbackType,
    });
  } catch (error) {
    console.error("Error in /api/feedback:", error);
    return res.status(500).json({
      error: "Failed to process feedback.",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.listen(port, () => {
  console.log(`ClarityAI MVP running at http://localhost:${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`OpenAI Integration: ${process.env.OPENAI_API_KEY ? "Enabled" : "Disabled (using local fallback)"}`);
});
