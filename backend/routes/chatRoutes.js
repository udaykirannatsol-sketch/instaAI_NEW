
const express = require("express");
const router = express.Router();

const {
  sendMessage,
  sendVoiceMessage,
  sendChatAttachment,
  deleteVoiceMessage,
  getMessages,
  setAutoReply,
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");
const uploadVoice = require("../middleware/uploadVoiceMiddleware");
const uploadChatAttachment = require("../middleware/uploadChatAttachmentMiddleware");

router.patch("/auto-reply", protect, setAutoReply);

router.post("/voice", protect, uploadVoice, sendVoiceMessage);
router.post("/attachment", protect, uploadChatAttachment, sendChatAttachment);
router.delete("/message/:messageId", protect, deleteVoiceMessage);
router.post("/", protect, sendMessage);
router.get("/:userId", protect, getMessages);

module.exports = router;
