
const express = require('express');

const router = express.Router();

const {
  expressAuthMiddleware,
} = require('../middleware/auth');

const {
  checkAiRateLimit,
} = require('../services/aiRateLimiter');

const {
  generateStudyResponse,
  generateExecutiveChatSummary,
} = require('../services/groqService');

// All AI endpoints require Firebase authentication.
router.use(expressAuthMiddleware);

// Check whether backend Groq is configured.
router.get('/status', (req, res) => {
  const configured = Boolean(
    process.env.GROQ_API_KEY &&
    process.env.GROQ_API_KEY.trim() &&
    !process.env.GROQ_API_KEY.includes('your_groq_api_key')
  );

  return res.json({
    configured,
    provider: configured ? 'groq' : 'local',
  });
});

// Shared AI rate-limit protection.
async function aiRateLimit(req, res, next) {
  try {
    const allowed = await checkAiRateLimit(req.user?.uid);

    if (!allowed) {
      return res.status(429).json({
        error: 'AI rate limit exceeded. Please try again later.',
      });
    }

    return next();
  } catch (err) {
    console.error('AI rate limiter error:', err.message);

    return res.status(503).json({
      error: 'AI service temporarily unavailable.',
    });
  }
}

// Generate a StudyBuddy response.
router.post('/chat', aiRateLimit, async (req, res) => {
  try {
    const {
      prompt,
      context = '',
      history = [],
      model = 'auto',
    } = req.body || {};

    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({
        error: 'A valid prompt is required.',
      });
    }

    if (
      typeof context !== 'string' ||
      !Array.isArray(history) ||
      typeof model !== 'string'
    ) {
      return res.status(400).json({
        error: 'Invalid AI request data.',
      });
    }

    if (prompt.length > 3000 || context.length > 5000 || history.length > 50) {
      return res.status(400).json({
        error: 'AI request exceeds allowed limits.',
      });
    }

    const result = await generateStudyResponse({
      prompt,
      context,
      history: history.slice(-8),
      model,
    });

    return res.json(result);
  } catch (err) {
    console.error('AI chat error:', err.message);

    return res.status(502).json({
      error: 'Unable to generate an AI response right now.',
    });
  }
});

// Generate an executive summary of a study-room discussion.
router.post('/summary', aiRateLimit, async (req, res) => {
  try {
    const {
      messages,
      roomName = 'Study Room',
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Messages are required to generate a summary.',
      });
    }

    if (messages.length > 200 || typeof roomName !== 'string') {
      return res.status(400).json({
        error: 'Invalid summary request data.',
      });
    }

    const result = await generateExecutiveChatSummary({
      messages,
      roomName,
    });

    return res.json(result);
  } catch (err) {
    console.error('AI summary error:', err.message);

    return res.status(502).json({
      error: 'Unable to generate the discussion summary right now.',
    });
  }
});

module.exports = router;
