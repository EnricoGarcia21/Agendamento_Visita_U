const crypto = require('crypto');

function isInvalidConfiguredToken(token) {
  return !token || token === 'change-me' || token.length < 32;
}

function safeTokenEquals(providedToken, configuredToken) {
  const provided = Buffer.from(providedToken);
  const configured = Buffer.from(configuredToken);

  if (provided.length !== configured.length) {
    return false;
  }

  return crypto.timingSafeEqual(provided, configured);
}

function requireApiToken(req, res, next) {
  const configuredToken = process.env.API_TOKEN;

  if (isInvalidConfiguredToken(configuredToken)) {
    return res.status(500).json({ message: 'API_TOKEN nao configurado de forma segura.' });
  }

  const authorizationHeader = req.get('authorization') || '';

  if (!authorizationHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Acesso nao autorizado.' });
  }

  const providedToken = authorizationHeader.slice(7).trim();

  if (!safeTokenEquals(providedToken, configuredToken)) {
    return res.status(401).json({ message: 'Token de acesso invalido.' });
  }

  return next();
}

module.exports = { requireApiToken };
