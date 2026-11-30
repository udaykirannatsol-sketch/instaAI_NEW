const express = require("express");
const router = express.Router();
const { createPost, getPosts, deletePost, reportPost } = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
const uploadPostImage = require("../middleware/uploadMiddleware");

router.get("/", protect, getPosts);
router.post("/", protect, uploadPostImage, createPost);
router.post("/:id/report", protect, reportPost);
router.delete("/:id", protect, deletePost);

module.exports = router;
