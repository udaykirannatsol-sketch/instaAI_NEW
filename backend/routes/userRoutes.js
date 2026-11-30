const express = require("express");
const router = express.Router();
const { getUsers, getMyProfile, getUserProfile, updateProfile, updateCover, updatePassword, getPreferences, updatePreferences } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const uploadAvatar = require("../middleware/uploadAvatarMiddleware");
const uploadCover = require("../middleware/uploadCoverMiddleware");

router.get("/", protect, getUsers);
router.get("/me", protect, getMyProfile);
router.get("/profile/:identifier", protect, getUserProfile);
router.get("/me/settings", protect, getPreferences);
router.put("/me/settings", protect, updatePreferences);
router.put("/me", protect, uploadAvatar, updateProfile);
router.put("/me/cover", protect, uploadCover, updateCover);
router.put("/me/password", protect, updatePassword);

module.exports = router;
