
const GROQ_API_URL =
  'https://api.groq.com/openai/v1/chat/completions';

const AI_MODELS = [
  {
    id: 'llama-3.3-70b-versatile',
    fallbackList: [
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'qwen/qwen3.8-27b',
    ],
  },
  {
    id: 'llama-3.1-8b-instant',
    fallbackList: [
      'llama-3.1-8b-instant',
      'openai/gpt-oss-20b',
      'qwen/qwen3.8-27b',
    ],
  },
  {
    id: 'deepseek-r1-distill-llama-70b',
    fallbackList: [
      'deepseek-r1-distill-llama-70b',
      'qwen-2.5-32b',
      'qwen/qwen3.8-27b',
      'openai/gpt-oss-120b',
    ],
  },
];

function routeModelForQuery(prompt) {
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

  const isShortQuery =
    text.length <= 60 && !text.includes('\n');

  if (isGreeting || isQuickDefinition || isShortQuery) {
    return 'llama-3.1-8b-instant';
  }

  return 'llama-3.3-70b-versatile';
}

function getModelChain(requestedModelId, prompt = '') {
  const allowedModel = AI_MODELS.some(
    (model) => model.id === requestedModelId
  );

  let effectiveId = allowedModel
    ? requestedModelId
    : 'auto';

  if (effectiveId === 'auto') {
    effectiveId = routeModelForQuery(prompt);
  }

  const modelDef = AI_MODELS.find(
    (model) => model.id === effectiveId
  );

  const list = modelDef
    ? [...modelDef.fallbackList]
    : [...AI_MODELS[0].fallbackList];

  const robustChain = [
    ...list,
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
  ];

  return {
    targetModel: effectiveId,
    chain: [...new Set(robustChain)],
  };
}

function getApiKey() {
  const key = process.env.GROQ_API_KEY;

  if (
    !key ||
    !key.trim() ||
    key.includes('your_groq_api_key')
  ) {
    throw new Error('Groq AI is not configured on the server');
  }

  return key.trim();
}

async function executeGroqChatCompletion({
  messages,
  model = 'auto',
  temperature = 0.6,
  max_tokens = 2000,
  signal,
}) {
  const apiKey = getApiKey();

  const lastUserMsg = [...messages]
    .reverse()
    .find((message) => message.role === 'user');

  const userPrompt = lastUserMsg?.content || '';

  const { targetModel, chain } = getModelChain(
    model,
    userPrompt
  );

  const startTime = Date.now();
  let lastError = null;

  for (const candidateModel of chain) {
    if (signal?.aborted) {
      throw new Error('AI request was cancelled');
    }

    const controller = new AbortController();

    const abortFromCaller = () => {
      controller.abort();
    };

    if (signal) {
      signal.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }

    const timeout = setTimeout(() => {
      controller.abort();
    }, 60000);

    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: candidateModel,
          messages,
          temperature,
          max_tokens,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        lastError = new Error(
          `Groq request failed with status ${response.status}`
        );

        console.warn(
          `[Groq] Model ${candidateModel} HTTP ${response.status}`
        );

        if ([401, 403].includes(response.status)) {
          throw lastError;
        }

        continue;
      }

      const data = await response.json();
      const choice = data.choices?.[0];

      let content = choice?.message?.content?.trim();

      if (!content && choice?.message?.reasoning) {
        content = choice.message.reasoning.trim();
      }

      if (content) {
        content = content
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .trim();

        if (content) {
          return {
            content,
            modelUsed: targetModel,
            actualModel: candidateModel,
            latencyMs: Date.now() - startTime,
          };
        }
      }

      lastError = new Error('Groq returned an empty response');
    } catch (err) {
      if (signal?.aborted) {
        throw new Error('AI request was cancelled');
      }

      lastError = err;

      if ([401, 403].some(
        (status) => err.message.includes(String(status))
      )) {
        throw err;
      }

      console.warn(
        `[Groq] Model ${candidateModel} error:`,
        err.message
      );
    } finally {
      clearTimeout(timeout);

      if (signal) {
        signal.removeEventListener('abort', abortFromCaller);
      }
    }
  }

  throw lastError || new Error('All Groq models failed');
}
function sanitizeText(value, maxLength = 3000) {
  if (typeof value !== 'string') return '';

  return value
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLength);
}

async function generateStudyResponse({
  prompt,
  context = '',
  history = [],
  model = 'auto',
  signal,
}) {  const cleanPrompt = sanitizeText(prompt, 3000);

  if (!cleanPrompt) {
    throw new Error('A valid AI prompt is required');
  }

  const cleanContext = sanitizeText(context, 5000);

  const systemMessage = {
    role: 'system',
    content: `You are StudyBuddy AI, an authentic, highly knowledgeable, and friendly study partner on Studix (a collaborative study platform).

HUMANIZER & COMMUNICATION RULES:
- Sound like a sharp, supportive human peer or mentor sitting next to the student.
- DO NOT use throat-clearing filler like "Sure! I would be happy to explain that!" or "As an AI, I...". Answer directly.
- BANNED CLICHES: Never use robotic AI words like "delve", "testament", "tapestry", "plethora", "beacon", "in conclusion", or "it is important to note".
- Use natural conversational flow, varied sentence lengths, and clear real-world examples.

CORE GUIDELINES BY QUESTION TYPE:
1. GREETINGS & CASUAL CHITCHAT:
   - Reply warmly and naturally in 1-2 friendly sentences.
   - Welcome them and ask what they'd like to study or code today.
   - NEVER generate tables, essays, or linguistic breakdowns for greetings!

2. CONCEPT EXPLANATIONS:
   - Structure cleanly with Markdown:
     - ### 💡 Concept Overview (concise 1-2 sentence core idea)
     - ### 🔧 How It Works (intuitive analogy or step-by-step logic)
     - ### 💻 Practical Example (short clean code snippet or concrete application)
     - ### 🎯 Key Takeaway (what to remember)

3. CODE & DEBUGGING:
   - Identify the cause or solution directly.
   - Provide a clean, formatted code block with language identifier.
   - Add 2-3 crisp bullet points explaining why the fix works.

4. COMPARISONS & DIFFERENCES:
   - Use a clean, well-formatted Markdown table (| Feature | A | B |).
   - Follow with a direct "When to use which" recommendation.

5. QUIZZES & PRACTICE:
   - Provide 3-5 numbered questions with clear difficulty levels.
   - Include hints or answers formatted cleanly below.

6. FORMATTING RULES:
   - Always output valid GitHub-Flavored Markdown (GFM).
   - NEVER output raw HTML tags like <br>, <p>, or <table>.
${cleanContext ? `\nActive Room Context from Peers:\n${cleanContext}` : ''}`,
  };

  const formattedHistory = (Array.isArray(history) ? history : [])
    .filter((message) => message?.content || message?.text)
    .slice(-8)
    .map((message) => ({
      role: message.role === 'assistant' ? 'assistant' : 'user',
      content: sanitizeText(
        String(message.content || message.text),
        1500
      ),
    }))
    .filter((message) => message.content);

  const messages = [
    systemMessage,
    ...formattedHistory,
    {
      role: 'user',
      content: cleanPrompt,
    },
  ];

 return executeGroqChatCompletion({
  messages,
  model,
  temperature: 0.6,
  max_tokens: 2000,
  signal,
});
}

async function generateExecutiveChatSummary({
  messages = [],
  roomName = 'Study Room',
  signal,
}) {
  const textMessages = (Array.isArray(messages) ? messages : [])
    .filter(
      (message) =>
        typeof message?.text === 'string' &&
        message.text &&
        !message.text.startsWith('Voice message')
    );

  if (textMessages.length === 0) {
    throw new Error('There are no messages to summarize');
  }

  const safeRoomName = sanitizeText(roomName, 100) || 'Study Room';

  const transcript = textMessages
    .slice(-40)
    .map((message) => {
      const sender = sanitizeText(message.senderName, 80) || 'Member';
      const text = sanitizeText(message.text, 1000);

      return `[${sender}]: ${text}`;
    })
    .join('\n');

  const systemPrompt = `You are a thoughtful, observant study partner on Studix (a real-time collaborative study platform).
Your task is to write a clean, grounded, human summary of the recent discussion in room "${safeRoomName}".

STRICT HUMANIZER & FACTUALITY RULES:
1. ABSOLUTE ACCURACY TO TRANSCRIPT:
   - Only summarize what participants ACTUALLY discussed in the transcript.
   - NEVER invent or hallucinate tasks, deliverables, code files, architecture proposals, or corporate style guides that nobody mentioned.
   - If the conversation was brief, casual, or introductory, summarize it honestly and warmly in 1-2 friendly sentences. Do NOT force a grandiose corporate breakdown for casual greetings.

2. HUMAN VOICE & TONE:
   - Sound like an intelligent, friendly human taking clean study notes.
   - Ban robotic AI buzzwords and corporate jargon: do not use "delve", "testament", "tapestry", "plethora", "collaboration cadence", "crucial milestone alignment", "supercharge", or "deep dive".
   - Keep language clear, direct, and pleasant to read.

3. STRUCTURED OUTPUT FORMAT:
You MUST format your output strictly in valid Markdown using these 4 section headers:

### Summary
A concise 2-3 sentence overview of what actually happened, who participated, and what the conversation focused on.

### Key Discussion Points
- 2-4 bullet points capturing genuine topics, questions asked, answers given, or shared resources.
- If the chat was very brief, 1-2 concise bullets are sufficient.

### Action Items
- List concrete tasks or promises that participants EXPLICITLY agreed to do.
- If NO tasks or commitments were made, write:
  *No pending action items or tasks were assigned in this discussion.*

### Next Study Focus
One helpful, encouraging study tip or concept suggestion directly relevant to "${safeRoomName}".`;

  const result = await executeGroqChatCompletion({
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: `Here is the discussion transcript from "${safeRoomName}":\n\n${transcript}`,
      },
    ],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 1200,
    signal, 
  });

  return result;
}

module.exports = {
  generateStudyResponse,
  generateExecutiveChatSummary,
};
