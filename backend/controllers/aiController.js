
const { generateAIResponse } = require("../services/aiService");

const chatWithAI = async (req, res) => {
  try {
    const { message, history, images } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter((entry) =>
        entry && ["user", "assistant"].includes(entry.role) &&
        typeof entry.content === "string" && entry.content.trim()
      ).map((entry) => {
        const safeEntry = { role: entry.role, content: entry.content.trim().slice(0, 3000) };
        if (entry.role === "user" && Array.isArray(entry.images)) safeEntry.images = entry.images.filter((image) => typeof image === "string" && image.length <= 2_000_000 && /^[A-Za-z0-9+/]+={0,2}$/.test(image)).slice(0, 3);
        return safeEntry;
      })
      : [];
    const lastImageTurn = safeHistory.findLastIndex((entry) => entry.images?.length);
    safeHistory.forEach((entry, index) => { if (entry.images && index !== lastImageTurn) delete entry.images; });

    const safeImages = Array.isArray(images)
      ? images.filter((image) => typeof image === "string" && image.length <= 2_000_000 && /^[A-Za-z0-9+/]+={0,2}$/.test(image)).slice(0, 3)
      : [];
    const reply = await generateAIResponse(message.trim().slice(0, 8000), safeHistory, safeImages);

    return res.status(200).json({
      success: true,
      mode: "ollama",
      reply
    });

  } catch (error) {
    console.error("Ollama Controller Error:", error.message);

    return res.status(503).json({
      success: false,
      message: /model.*not found/i.test(error.message || "")
        ? "Image chat requires the Ollama vision model. Install it with: ollama pull qwen2.5vl:3b"
        : "Ollama AI is unavailable. Please check whether Ollama is running."
    });
  }
};

module.exports = { chatWithAI };
