const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const voiceDirectory = path.join(__dirname, "..", "uploads", "voice");
const audioTypes = new Map([
  ["audio/webm", ".webm"],
  ["audio/ogg", ".ogg"],
  ["audio/mp4", ".m4a"],
  ["audio/mpeg", ".mp3"],
  ["audio/wav", ".wav"],
  ["audio/x-wav", ".wav"],
  ["audio/aac", ".aac"],
]);
const normalizedType = (mimeType) => String(mimeType || "").toLowerCase().split(";")[0].trim();

module.exports = multer({
  storage: multer.diskStorage({
    destination: (req, file, callback) => {
      fs.mkdir(voiceDirectory, { recursive: true }, (error) => callback(error, voiceDirectory));
    },
    filename: (req, file, callback) => callback(null, `${randomUUID()}${audioTypes.get(normalizedType(file.mimetype))}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!audioTypes.has(normalizedType(file.mimetype))) {
      const error = new Error("Choose a supported voice recording format.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
}).single("voice");
