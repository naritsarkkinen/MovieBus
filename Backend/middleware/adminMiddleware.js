function isAdmin(user) {
  const configuredEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  return user.role === 'admin' || Boolean(configuredEmail && user.email?.toLowerCase() === configuredEmail);
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) {
    return res.status(403).json({ error: 'Administrator access is required.' });
  }
  next();
}

export { isAdmin, requireAdmin };
