const fs = require('fs');
const { Pool } = require('pg');

const useSsl = process.env.DB_SSL === 'true' || process.env.NODE_ENV === 'production';
const sslCaPath = process.env.DB_CA_CERT_PATH;

function buildSslConfig() {
  if (!useSsl) {
    return false;
  }

  if (sslCaPath) {
    return {
      ca: fs.readFileSync(sslCaPath, 'utf8'),
      rejectUnauthorized: true
    };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Defina DB_CA_CERT_PATH para validar o certificado SSL do PostgreSQL em producao.');
  }

  return { rejectUnauthorized: true };
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: buildSslConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('connect', () => {
  console.log('PostgreSQL conectado');
});

pool.on('error', (error) => {
  console.error('Erro inesperado no pool do PostgreSQL:', error);
});

module.exports = pool;
