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
]);

module.exports = multer({
  storage: multer.diskStorage({
    destination: (req, file, callback) => {
      fs.mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory));
    },
    filename: (req, file, callback) => callback(null, `${randomUUID()}${extensionsByType.get(file.mimetype)}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!extensionsByType.has(file.mimetype)) {
      const error = new Error("Choose a JPG, PNG, WebP, GIF, or AVIF profile photo.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
}).single("avatar");
