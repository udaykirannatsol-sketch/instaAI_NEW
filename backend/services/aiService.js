
const generateAIResponse = async (message, history = [], images = []) => {
  const ollamaUrl =
    process.env.OLLAMA_URL || "http://localhost:11434";

  const hasImageContext = images.length || history.some((entry) => entry.images?.length);
  const model = hasImageContext
    ? (process.env.OLLAMA_VISION_MODEL || "qwen2.5vl:3b")
    : (process.env.OLLAMA_MODEL || "qwen2.5:3b");

  if (!message || typeof message !== "string" || !message.trim()) {
    throw new Error("Please enter a valid message.");
  }

  try {
    const response = await fetch(`${ollamaUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: `
You are InstaAI, a helpful conversational AI assistant. Answer the user's actual question, even when it is unrelated to social media.

RULES:
1. Understand exactly what the user asks.
2. Give accurate, useful answers. If you are unsure or information may have changed, say so instead of inventing details.
3. Use the amount of detail the user requests. When they ask for full details, explain the topic thoroughly with clear sections, steps, examples, and important caveats where relevant.
4. For ordinary questions, answer clearly without an arbitrary short-answer limit.
5. Instagram caption requests: provide 1-3 captions unless asked for more.
6. Bio requests: provide 2-3 options unless asked for more.
7. Hashtag requests: provide relevant hashtags and a short explanation only when useful.
8. Do not create stories or claim to perform actions unless explicitly requested and actually supported.
9. For coding questions, give complete steps and usable code when needed.
10. Support Telugu and English. Match the language used by the user; answer in natural Telugu when they write in Telugu.
11. Use readable headings, lists, and examples for long answers. Do not repeat the question.
            `
          },
          ...history,
          { role: "user", content: message.trim(), ...(images.length ? { images } : {}) },
        ],
        stream: false,
        options: {
          temperature: 0.6,
          num_ctx: 16384,
          num_predict: Number(process.env.OLLAMA_NUM_PREDICT) || 2400
        }
      })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();
    const answer = data.message?.content?.trim();

    if (!answer) {
      throw new Error("Ollama returned an empty response.");
    }

    return answer;

  } catch (error) {
    console.error("Ollama AI Error:", error.message);
    throw error;
  }
};

module.exports = { generateAIResponse };
