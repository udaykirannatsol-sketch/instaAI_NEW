const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  const status = err.code === "LIMIT_FILE_SIZE" ? 413 : (err.status || 500);
  const message = err.code === "LIMIT_FILE_SIZE"
    ? (req.path.endsWith("/chat/voice") ? "Voice recordings are limited to 10 MB." : "Uploaded media is too large. Profile photos are limited to 10 MB and posts or videos to 100 MB.")
    : (err.message || "Internal Server Error");

  res.status(status).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
