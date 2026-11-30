const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const uploadDirectory = path.join(__dirname, "..", "uploads");
const extensionsByType = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
  ["image/heic", ".heic"],
  ["image/heif", ".heif"],
  ["video/mp4", ".mp4"],
  ["video/webm", ".webm"],
  ["video/quicktime", ".mov"],
]);

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    fs.mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory));
  },
  filename: (req, file, callback) => {
    callback(null, `${randomUUID()}${extensionsByType.get(file.mimetype)}`);
  },
});

const uploadPostImage = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!extensionsByType.has(file.mimetype)) {
      const error = new Error("Choose a supported photo or video format such as JPEG, PNG, WebP, MP4, WebM, or MOV.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
}).single("image");

module.exports = uploadPostImage;
