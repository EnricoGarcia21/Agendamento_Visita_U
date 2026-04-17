function requireApiToken(req, res, next) {
  const configuredToken = process.env.API_TOKEN;

  if (!configuredToken) {
    return next();
  }

  const authorizationHeader = req.get('authorization') || '';

  if (!authorizationHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Acesso nao autorizado.' });
  }

  const providedToken = authorizationHeader.slice(7).trim();

  if (providedToken !== configuredToken) {
    return res.status(401).json({ message: 'Token de acesso invalido.' });
  }

  return next();
}

module.exports = { requireApiToken };
