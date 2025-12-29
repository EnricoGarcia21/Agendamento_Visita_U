const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const visitasRoutes = require('./src/routes/visitasRoutes');

const app = express();

// Security headers
app.use(helmet());

// Logging
app.use(morgan('combined'));

// Rate limiting (basic)
const limiter = rateLimit({ windowMs: 60 * 1000, max: 200 });
app.use(limiter);

// CORS - permitir origem configurável em produção
const FRONTEND_URL = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: FRONTEND_URL }));

app.use(express.json());

// Health route
app.get('/health', (req, res) => {
	res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

app.use('/api/visitas', visitasRoutes);

// Error handler (minimal)
app.use((err, req, res, next) => {
	console.error(err);
	res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;
