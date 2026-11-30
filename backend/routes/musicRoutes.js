const express = require("express");
const { getMusic } = require("../controllers/musicController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.get("/", protect, getMusic);

module.exports = router;
