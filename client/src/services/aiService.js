
/**
 * AI StudyBuddy Service
 * Secure backend-powered AI service for Studix.
 * Groq API credentials remain private on the Express backend.
 */

import { get, post } from '@/services/api';

// Production guards
const MAX_INPUT_LENGTH = 3000;

/**
 * Available AI models
 */
export const AI_MODELS = [
  {
    id: 'auto',
    name: 'Auto (Smart Router)',
    badge: 'Auto Router',
    shortName: 'Auto',
    tag: 'Smart',
    description: 'Intelligently selects the best model based on query complexity',
    speed: 'Dynamic',
    icon: 'Sparkles',
  },
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    badge: 'Llama 3.3 70B',
    shortName: 'Llama 3.3',
    tag: 'Balanced',
    description: 'Deep conceptual reasoning & comprehensive tutoring (Meta)',
    speed: 'Balanced',
    fallbackList: [
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'qwen/qwen3.8-27b',
    ],
    icon: 'Bot',
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    badge: 'Llama 3.1 8B',
    shortName: '8B Instant',
    tag: 'Fastest',
    description: 'Ultra-fast low-latency answers & quick definitions (Meta)',
    speed: '< 200ms',
    fallbackList: [
      'llama-3.1-8b-instant',
      'openai/gpt-oss-20b',
      'qwen/qwen3.8-27b',
    ],
    icon: 'Zap',
  },
  {
    id: 'deepseek-r1-distill-llama-70b',
    name: 'DeepSeek R1 70B',
    badge: 'DeepSeek R1',
    shortName: 'DeepSeek R1',
    tag: 'Reasoning',
    description: 'Advanced logic, step-by-step math & code debugging',
    speed: 'Deep Logic',
    fallbackList: [
      'deepseek-r1-distill-llama-70b',
      'qwen-2.5-32b',
      'qwen/qwen3.8-27b',
      'openai/gpt-oss-120b',
    ],
    icon: 'Brain',
  },
];

/**
 * Check whether the backend has Groq configured.
 */
export async function getGroqStatus() {
  return get('/api/ai/status');
}

/**
 * Intelligent router: analyzes query complexity.
 */
export function routeModelForQuery(prompt) {
  if (!prompt || typeof prompt !== 'string') {
    return 'llama-3.3-70b-versatile';
  }

  const text = prompt.trim();
  const lower = text.toLowerCase();

  const codePatterns = [
    /```[\s\S]*?```/,
    /\b(function|const|let|var|def|class|import|return|export|async|await)\b/,
    /\b(debug|bug|error|exception|traceback|syntax|stack overflow|refactor|compile|segmentation fault)\b/,
    /\b(algorithm|big-o|time complexity|space complexity|binary search|dynamic programming|recursion|dfs|bfs|graph|matrix)\b/,
    /\b(derivative|integral|eigenvalue|calculus|probability|math proof|theorem|equation|polynomial)\b/,
    /[{}()[\]<>=;]{3,}/,
  ];

  if (codePatterns.some(
    (pattern) => pattern.test(lower) || pattern.test(text)
  )) {
    return 'deepseek-r1-distill-llama-70b';
  }

  const isGreeting =
    /^(hi+|hello+|hey+|yo+|sup|howdy|good\s*(morning|afternoon|evening)|what'?s\s*up)\b/i.test(lower);

  const isQuickDefinition =
    /^(what is|define|who is|meaning of|translate)\s+[\w\s]{1,35}\??$/i.test(lower);

  const isShortQuery = text.length <= 60 && !text.includes('\n');

  if (isGreeting || isQuickDefinition || isShortQuery) {
    return 'llama-3.1-8b-instant';
  }

  return 'llama-3.3-70b-versatile';
}

/**
 * Send StudyBuddy requests securely through the backend.
 * No Groq API key is exposed to the browser.
 */
export async function callGroqApi({
  prompt,
  context = '',
  history = [],
  model = 'auto',
  signal = null,
}) {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const formattedHistory = (history || [])
    .filter((m) => m.content || m.text)
    .slice(-8)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || m.text).slice(0, 1500),
    }));

  return post(
    '/api/ai/chat',
    {
      prompt: String(prompt || '').slice(0, 3000),
      context: String(context || '').slice(0, 5000),
      history: formattedHistory,
      model,
    },
    {
      timeout: 65000,
      signal,
    }
  );
}

/**
 * Sanitize AI input.
 */
export function sanitizeAiInput(input) {
  if (!input) return '';

  return String(input)
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, MAX_INPUT_LENGTH);
}

/**
 * Build clean, humanized study summary fallback
 * when offline or when the API is unavailable.
 */
export function buildSmartFallbackSummary(
  textMessages = [],
  roomName = 'Study Room'
) {
  if (!textMessages || textMessages.length === 0) {
    return `### Summary
No messages have been recorded in **${roomName}** yet. As soon as you and your peers start chatting, you can generate a quick summary here!

### Key Discussion Points
- Waiting for the first discussion topics or questions.

### Action Items
*No pending action items or tasks.*

### Next Study Focus
Start by sharing what you're working on today or ask a question to kick off the session!`;
  }

  const participants = Array.from(
    new Set(textMessages.map((m) => m.senderName || 'Anonymous'))
  ).filter(Boolean);

  const questions = textMessages
    .filter((m) => m.text && m.text.includes('?'))
    .slice(-5);

  const allText = textMessages
    .map((m) => m.text || '')
    .join(' ');

  const wordCounts = {};

  allText
    .toLowerCase()
    .replace(/[^a-z0-9_\-\s]/g, '')
    .split(/\s+/)
    .forEach((w) => {
      if (
        w.length > 3 &&
        ![
          'about', 'there', 'would', 'could', 'should', 'think',
          'where', 'which', 'what', 'have', 'from', 'this',
          'that', 'with', 'your', 'just', 'been', 'were',
          'hello', 'good', 'some',
        ].includes(w)
      ) {
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      }
    });

  const topKeywords = Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));

  const commitmentPatterns = [
    /\b(i will|i'll|let's|we need to|todo:|task:)\b/i,
  ];

  const detectedTasks = textMessages
    .filter((m) =>
      commitmentPatterns.some((p) => p.test(m.text || ''))
    )
    .slice(-4);

  const isBriefChat = textMessages.length <= 10;

  const participantStr =
    participants.length > 0 ? participants.join(', ') : 'Study group';

  let out = `### Summary\n`;

  if (isBriefChat) {
    out += `The group recently opened discussion in **${roomName}** with **${participantStr}**. Across ${textMessages.length} brief exchange${textMessages.length === 1 ? '' : 's'}, members connected and initiated conversation.\n\n`;
  } else {
    out += `Active study session in **${roomName}** with **${participantStr}** (${textMessages.length} messages analyzed). The team collaborated on shared learning objectives and problem solving.\n\n`;
  }

  out += `### Key Discussion Points\n`;

  if (questions.length > 0) {
    questions.forEach((q) => {
      out += `- **Question raised by ${q.senderName || 'peer'}**: *"${q.text.slice(0, 120)}"${q.text.length > 120 ? '...' : ''}*\n`;
    });
  } else if (topKeywords.length > 0) {
    out += `- **Topics mentioned**: High interest around **${topKeywords.join(', ')}**.\n`;
    out += `- **Interaction**: Members shared quick updates and coordinated in the room.\n`;
  } else {
    out += `- Members greeted each other and checked into the study channel.\n`;
  }

  out += `\n`;
  out += `### Action Items\n`;

  if (detectedTasks.length > 0) {
    detectedTasks.forEach((t, i) => {
      out += `${i + 1}. ${t.text.trim()} *(mentioned by ${t.senderName || 'Team'})*\n`;
    });
  } else {
    out += `*No pending action items or tasks were assigned in this discussion.*\n`;
  }

  out += `\n`;
  out += `### Next Study Focus\n`;
  out += `Continue building understanding in **${roomName}**. Feel free to tag \`@ai\` in the chat if you need an explanation, code review, or practice quiz on any topic!`;

  return out;
}

/**
 * Summarize a list of chat messages into structured study notes.
 */
export function summarizeChatDiscussion(
  messages = [],
  roomName = 'Study Room'
) {
  const textMessages = (messages || []).filter(
    (m) => m.text && !m.text.startsWith('Voice message')
  );

  return buildSmartFallbackSummary(textMessages, roomName);
}

/**
 * Generate a grounded chat summary through the backend.
 */
export async function generateExecutiveChatSummary({
  messages = [],
  roomName = 'Study Room',
  signal = null,
}) {
  const textMessages = (messages || []).filter(
    (m) => m.text && !m.text.startsWith('Voice message')
  );

  if (textMessages.length === 0) {
    return buildSmartFallbackSummary([], roomName);
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  try {
    const result = await post(
      '/api/ai/summary',
      {
        messages: textMessages.slice(-40),
        roomName,
      },
      {
        timeout: 65000,
        signal,
      }
    );

    if (result?.content) {
      return result.content;
    }

    return buildSmartFallbackSummary(textMessages, roomName);
  } catch (err) {
    if (err.name === 'AbortError' || signal?.aborted) {
      throw err;
    }

    console.warn(
      '[AI Service] Backend summary error, using fallback:',
      err.message
    );

    return buildSmartFallbackSummary(textMessages, roomName);
  }
}

/**
 * Generate intelligent AI responses for chat mentions
 * or direct AI queries.
 */
export async function generateAiStudyResponse(
  userInput,
  recentMessages = [],
  options = {}
) {
  const cleanInput = sanitizeAiInput(userInput);
  const lower = cleanInput.toLowerCase();

  const contextSnippet = recentMessages
    .slice(-6)
    .map((m) => `${m.senderName}: ${m.text}`)
    .join(' | ');

  const rawPrompt = cleanInput
    .replace(/^@ai\s*/i, '')
    .replace(/^@studybuddy\s*/i, '')
    .replace(/^\/ai\s*/i, '')
    .replace(/^ai:\s*/i, '')
    .trim();

  const isGreeting =
    /^(hi+|hello+|hey+|yo+|sup|howdy|good\s*(morning|afternoon|evening)|what'?s\s*up)\b/i.test(rawPrompt) ||
    rawPrompt.length <= 3;

  // Try the backend first.
  try {
    const groqAnswer = await callGroqApi({
      prompt: cleanInput,
      context: contextSnippet,
      model: options?.model || 'auto',
      signal: options?.signal,
    });

    if (groqAnswer?.content) {
      return groqAnswer.content;
    }

    if (typeof groqAnswer === 'string') {
      return groqAnswer;
    }
  } catch (err) {
    if (err.name === 'AbortError' || options?.signal?.aborted) {
      throw err;
    }

    console.warn(
      '[AI Service] Backend response error, falling back to local template:',
      err.message
    );
  }

  // Preserve local fallback behavior.
  if (isGreeting) {
    return (
      `### Welcome to StudyBuddy\n\n` +
      `I'm **StudyBuddy AI**, your real-time academic companion on Studix.\n\n` +
      `What are we studying or working on today? Here's how I can help:\n` +
      `- **Explain concepts** with clear real-world analogies (\`@ai explain <topic>\`)\n` +
      `- **Debug & write code** with step-by-step fixes (\`@ai code <issue>\`)\n` +
      `- **Test your knowledge** with a quick quiz (\`@ai quiz me\`)\n` +
      `- **Summarize room discussions** anytime (\`@ai summarize\`)\n\n` +
      `Ask a question or tag me anytime with \`@ai\`! 🚀`
    );
  }

  if (
    lower.includes('summarize') ||
    lower.includes('summary') ||
    lower.includes('recap')
  ) {
    return generateExecutiveChatSummary({
      messages: recentMessages,
      roomName: 'Study Room',
      signal: options?.signal,
    });
  }

  if (
    lower.includes('explain') ||
    lower.includes('what is') ||
    lower.includes('how does') ||
    lower.includes('break down') ||
    lower.includes('define')
  ) {
    const topic = cleanInput
      .replace(/^@ai\s*/i, '')
      .replace(/^@studybuddy\s*/i, '')
      .replace(/^\/ai\s*/i, '')
      .replace(/explain\s*(this\s*:?)?/i, '')
      .replace(/concept\s*clearly\s*:?/i, '')
      .replace(/["']/g, '')
      .trim();

    if (
      !topic ||
      /^(hi+|hello+|hey+|yo+|sup)\b/i.test(topic) ||
      topic.length <= 3
    ) {
      return (
        `### Ready to Study\n\n` +
        `Tell me what topic or concept you'd like to explore today! For example:\n` +
        `- \`@ai explain async/await in JavaScript\`\n` +
        `- \`@ai explain binary search trees\`\n` +
        `- \`@ai explain the difference between TCP and UDP\`\n\n` +
        `I'll break it down with clear explanations and examples! 💡`
      );
    }

    return (
      `### Concept Overview: ${topic}\n\n` +
      `Here is a clear, step-by-step breakdown:\n\n` +
      `1. **Core Idea:** **${topic}** is best understood through its fundamental purpose and practical application.\n` +
      `2. **Real-world Analogy:** Think of it like a coordinated system where each component has a single, well-defined responsibility.\n` +
      `3. **Practical Application:** Connect this concept directly to what you are studying or building right now.\n\n` +
      `**🎯 Key Takeaway:** Understanding *why* it works makes remembering *how* it works effortless.\n\n` +
      `*Want me to give a code example, quiz you on this, or simplify it further? Just ask \`@ai quiz me\`!*`
    );
  }

  if (
    lower.includes(' vs ') ||
    lower.includes('difference between') ||
    lower.includes('compare')
  ) {
    return (
      `### Comparison & Key Differences\n\n` +
      `| Dimension | Option A | Option B |\n` +
      `|---|---|---|\n` +
      `| **Primary Purpose** | Specialized for specific workflows | General-purpose, flexible usage |\n` +
      `| **Performance** | Optimized for lower overhead | Balances ease of use with speed |\n` +
      `| **When to Choose** | When strict guarantees are required | Rapid prototyping and standard builds |\n\n` +
      `**💡 Recommendation:** Pick the approach that matches your project's scaling goals and team conventions.`
    );
  }

  if (
    lower.includes('quiz') ||
    lower.includes('test me') ||
    lower.includes('practice question')
  ) {
    return (
      `### Quick Knowledge Check\n\n` +
      `Test your understanding with these practice questions:\n\n` +
      `**1.** What is the primary difference between synchronous and asynchronous operations?\n` +
      `**2.** Why is time complexity (Big-O) crucial when scaling algorithms?\n` +
      `**3.** What is the benefit of breaking state down into smaller, predictable units?\n\n` +
      `*Reply in chat with your answers, and I'll review them for you!* 🎯`
    );
  }

  if (
    lower.includes('code') ||
    lower.includes('debug') ||
    lower.includes('error') ||
    lower.includes('bug') ||
    lower.includes('syntax')
  ) {
    return (
      `### Code & Debugging Assistant\n\n` +
      `Here is how to isolate and fix this issue:\n\n` +
      `1. **Identify the exact error line:** Check your stack trace and console output.\n` +
      `2. **Validate your data types:** Ensure values aren't \`undefined\` or \`null\` prior to access.\n` +
      `3. **Step through execution:** Add targeted logging or inspect state transitions.\n\n` +
      `\`\`\`javascript\n` +
      `// Example safe validation pattern\n` +
      `if (!data || typeof data !== 'object') {\n` +
      `  console.warn('Expected valid payload, received:', data);\n` +
      `  return fallback;\n` +
      `}\n` +
      `\`\`\`\n\n` +
      `Paste the specific snippet or error message here and I'll debug it with you! 🔍`
    );
  }

  if (
    lower.includes('simplif') ||
    lower.includes('eli5') ||
    lower.includes('simple terms')
  ) {
    return (
      `### Simplified Explanation\n\n` +
      `Imagine you're organizing items with labeled boxes 📦:\n` +
      `- Each box has a specific purpose.\n` +
      `- You only open the box when you need what's inside.\n` +
      `- If a box is missing or misplaced, you check your inventory first.\n\n` +
      `Keep it simple, step-by-step, and don't try to memorize everything at once. What part should we zoom in on? 🌟`
    );
  }

  return (
    `### StudyBuddy AI\n\n` +
    `Great study topic: **${rawPrompt || 'your current lesson'}**!\n\n` +
    `- **Direct Answer:** Let's break this down clearly for your study group.\n` +
    `- **Tip:** You can ask me to \`@ai explain <topic>\`, \`@ai code <problem>\`, or \`@ai quiz me\` anytime directly in this chat!\n` +
    (contextSnippet
      ? `\n*📎 Context from your study room has been referenced.*`
      : '') +
    `\n\nWhat would you like to explore next? 🚀`
  );
}
