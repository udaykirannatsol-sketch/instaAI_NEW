
const pool = require("../config/db");
const canChatWith = require("../utils/canChatWith");
const { generateAIResponse } = require("../services/aiService");
const fs = require("fs/promises");
const path = require("path");

// ----------------------------------
// AUTO REPLY ON / OFF
// ----------------------------------
const setAutoReply = async (req, res) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== "boolean") {
      return res.status(400).json({
        message: "enabled must be true or false",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET auto_reply_enabled = $1
       WHERE id = $2
       RETURNING auto_reply_enabled`,
      [enabled, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      success: true,
      auto_reply_enabled: result.rows[0].auto_reply_enabled,
    });
  } catch (error) {
    console.error("Auto Reply setting error:", error.message);
    return res.status(500).json({
      message: "Could not update Auto Reply setting",
    });
  }
};

// ----------------------------------
// GENERATE AND SAVE AUTO REPLY
// ----------------------------------
const createAutoReply = async (incomingMessage) => {
  const { id, sender_id, receiver_id, message } = incomingMessage;

  try {
    // Check whether the receiving user's Auto Reply is ON.
    const setting = await pool.query(
      `SELECT auto_reply_enabled
       FROM users
       WHERE id = $1`,
      [receiver_id]
    );

    if (!setting.rows.length || setting.rows[0].auto_reply_enabled !== true) {
      return null;
    }

    // Get recent conversation history, excluding the current message.
    const historyResult = await pool.query(
      `SELECT sender_id, receiver_id, message
       FROM messages
       WHERE (
         (sender_id = $1 AND receiver_id = $2)
         OR
         (sender_id = $2 AND receiver_id = $1)
       )
       AND id <> $3
       ORDER BY created_at DESC
       LIMIT 10`,
      [sender_id, receiver_id, id]
    );

    const history = historyResult.rows.reverse().map((item) => ({
      role: String(item.sender_id) === String(receiver_id)
        ? "assistant"
        : "user",
      content: item.message,
    }));

    const prompt = `
You are the AI Auto Reply assistant for the recipient's InstaAI account.

Reply naturally and helpfully to the incoming chat message.
Keep the response conversational and reasonably short.
Do not claim that you are the account owner or a human.
If someone asks whether you are AI, be transparent.

Incoming message:
${message}
`;

    const aiAnswer = await generateAIResponse(prompt, history);

    if (!aiAnswer || !aiAnswer.trim()) {
      return null;
    }

    // Save AI response as a message from the receiving user's account.
    const savedReply = await pool.query(
      `INSERT INTO messages
       (sender_id, receiver_id, message, is_ai_reply)
       VALUES ($1, $2, $3, TRUE)
       RETURNING *`,
      [receiver_id, sender_id, aiAnswer.trim()]
    );

    return savedReply.rows[0];
  } catch (error) {
    console.error("Auto Reply generation error:", error.message);
    return null;
  }
};

// ----------------------------------
// DELETE VOICE MESSAGE
// ----------------------------------
const deleteVoiceMessage = async (req, res) => {
  try {
    const messageId = Number(req.params.messageId);

    if (!Number.isInteger(messageId) || messageId < 1) {
      return res.status(400).json({ message: "Invalid message" });
    }

    const found = await pool.query(
      "SELECT id, sender_id, message FROM messages WHERE id = $1",
      [messageId]
    );

    if (!found.rows.length) {
      return res.status(404).json({ message: "Message not found" });
    }

    const voiceMessage = found.rows[0];

    if (String(voiceMessage.sender_id) !== String(req.user.id)) {
      return res.status(403).json({
        message: "You can only delete your own voice messages",
      });
    }

    if (
      typeof voiceMessage.message !== "string" ||
      !voiceMessage.message.startsWith("VOICE:/uploads/voice/")
    ) {
      return res.status(400).json({
        message: "Only voice messages can be deleted here",
      });
    }

    await pool.query(
      "DELETE FROM messages WHERE id = $1 AND sender_id = $2",
      [messageId, req.user.id]
    );

    const filename = path.basename(
      voiceMessage.message.slice("VOICE:/uploads/voice/".length)
    );

    if (filename) {
      await fs.unlink(
        path.join(__dirname, "..", "uploads", "voice", filename)
      ).catch(() => {});
    }

    return res.json({ success: true, messageId });
  } catch (error) {
    return res.status(500).json({
      message: "Voice message deletion failed",
    });
  }
};

// ----------------------------------
// SEND VOICE MESSAGE
// ----------------------------------
const sendVoiceMessage = async (req, res) => {
  try {
    const { receiver_id } = req.body;

    if (!receiver_id || !req.file) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});

      return res.status(400).json({
        message: "Choose a voice recording and a recipient",
      });
    }

    if (!await canChatWith(req.user.id, receiver_id)) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        message: "This conversation is unavailable",
      });
    }

    const voiceUrl = `/uploads/voice/${req.file.filename}`;

    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, receiver_id, `VOICE:${voiceUrl}`]
    );

    return res.status(201).json({
      success: true,
      message: result.rows[0],
    });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});

    return res.status(500).json({
      message: "Voice message sending failed",
    });
  }
};

// ----------------------------------
// SEND CHAT ATTACHMENT
// ----------------------------------
const sendChatAttachment = async (req, res) => {
  try {
    const { receiver_id } = req.body;

    if (!receiver_id || !req.file) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});

      return res.status(400).json({
        message: "Choose a file and a recipient",
      });
    }

    if (!await canChatWith(req.user.id, receiver_id)) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        message: "This conversation is unavailable",
      });
    }

    const attachment = {
      url: `/uploads/chat/${req.file.filename}`,
      name: path.basename(req.file.originalname || "attachment"),
      mime: req.file.mimetype,
    };

    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        req.user.id,
        receiver_id,
        `ATTACHMENT:${JSON.stringify(attachment)}`,
      ]
    );

    return res.status(201).json({
      success: true,
      message: result.rows[0],
    });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});

    return res.status(500).json({
      message: "Attachment sending failed",
    });
  }
};

// ----------------------------------
// SEND TEXT MESSAGE + AUTO REPLY
// ----------------------------------
const sendMessage = async (req, res) => {
  try {
    const { receiver_id, message } = req.body;

    if (!receiver_id || !message || !message.trim()) {
      return res.status(400).json({
        message: "Receiver and message are required",
      });
    }

    if (!await canChatWith(req.user.id, receiver_id)) {
      return res.status(404).json({
        message: "This conversation is unavailable",
      });
    }

    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, receiver_id, message.trim()]
    );

    const sentMessage = result.rows[0];

    // Check receiver's Auto Reply setting and generate a reply if enabled.
    const autoReplyMessage = await createAutoReply(sentMessage);

    return res.status(201).json({
      success: true,
      message: sentMessage,
      autoReply: autoReplyMessage,
    });
  } catch (error) {
    console.error("Send message error:", error.message);

    return res.status(500).json({
      message: "Message sending failed",
    });
  }
};

// ----------------------------------
// GET MESSAGES
// ----------------------------------
const getMessages = async (req, res) => {
  try {
    const otherUserId = req.params.userId;

    if (!await canChatWith(req.user.id, otherUserId)) {
      return res.status(404).json({
        message: "This conversation is unavailable",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [req.user.id, otherUserId]
    );

    return res.json({
      success: true,
      messages: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not load messages",
    });
  }
};

module.exports = {
  sendMessage,
  sendVoiceMessage,
  sendChatAttachment,
  deleteVoiceMessage,
  getMessages,
  setAutoReply,
};
