function requireAdmin(req, res, next) {
  const configuredEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const isConfiguredAdmin = configuredEmail && req.user.email?.toLowerCase() === configuredEmail;

  if (req.user.role !== 'admin' && !isConfiguredAdmin) {
    return res.status(403).json({ error: 'Administrator access is required.' });
  }
  next();
}

export { requireAdmin };
