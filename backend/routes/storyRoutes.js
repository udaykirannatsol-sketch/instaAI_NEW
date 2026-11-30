const express = require("express");
const { createStory, getStories, viewStory } = require("../controllers/storyController");
const { protect } = require("../middleware/authMiddleware");
const uploadStoryImage = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", protect, getStories);
router.post("/", protect, uploadStoryImage, createStory);
router.post("/:id/view", protect, viewStory);

module.exports = router;
