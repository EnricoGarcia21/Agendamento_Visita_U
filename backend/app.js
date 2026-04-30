const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const visitasRoutes = require('./src/routes/visitasRoutes');
const { requireApiToken } = require('./src/middlewares/authMiddleware');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.FRONTEND_URLS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (isProduction && allowedOrigins.length === 0) {
  throw new Error('Defina FRONTEND_URLS para iniciar a aplicacao em producao.');
}

if (!isProduction && process.env.REQUIRE_CONFIGURED_CORS === 'true' && allowedOrigins.length === 0) {
  throw new Error('Defina FRONTEND_URLS quando REQUIRE_CONFIGURED_CORS=true.');
}

app.disable('x-powered-by');
app.set('trust proxy', isProduction ? 1 : 0);

app.use(helmet());
app.use(morgan(isProduction ? 'combined' : 'dev'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

app.use(cors({
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (!isProduction && allowedOrigins.length === 0) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origem nao permitida pelo CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

app.use('/api/visitas', requireApiToken, visitasRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Rota nao encontrada.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  const message = statusCode >= 500 ? 'Erro interno do servidor.' : err.message;
  res.status(statusCode).json({ message });
});

module.exports = app;
