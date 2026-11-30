const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const uploadDirectory = path.join(__dirname, "..", "uploads", "chat");
const allowedTypes = new Map([
  ["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"], ["image/gif", ".gif"], ["image/avif", ".avif"],
  ["video/mp4", ".mp4"], ["video/webm", ".webm"], ["video/quicktime", ".mov"],
  ["audio/mpeg", ".mp3"], ["audio/ogg", ".ogg"], ["audio/mp4", ".m4a"], ["audio/wav", ".wav"],
  ["application/pdf", ".pdf"], ["text/plain", ".txt"], ["application/msword", ".doc"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
  ["application/vnd.ms-excel", ".xls"], ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
]);

module.exports = multer({
  storage: multer.diskStorage({
    destination: (req, file, callback) => fs.mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory)),
    filename: (req, file, callback) => callback(null, `${randomUUID()}${allowedTypes.get(file.mimetype)}`),
  }),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Choose a supported photo, video, audio, PDF, or document file.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
}).single("file");
