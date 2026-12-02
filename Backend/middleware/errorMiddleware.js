function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.publicCode || error.type === 'entity.parse.failed') {
    const code = error.publicCode || 'INVALID_JSON';
    const message = error.publicCode ? error.message : 'The request body contains invalid JSON.';
    console.error(req.method, req.path, code, error.cause?.code || error.cause?.name || '');
    return res.status(error.status).json({ error: message, code });
  }
  console.error(error);

  const status = Number(error.status) || 500;
  res.status(status).json({
    error: status >= 500 ? 'Internal server error.' : error.message
  });
}

module.exports = { notFound, errorHandler };
