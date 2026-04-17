const path = require('path');
const dotenv = require('dotenv');

const primaryEnvPath = path.join(__dirname, '.env');
const legacyEnvPath = path.join(__dirname, 'src', '.env');

const primaryResult = dotenv.config({ path: primaryEnvPath });
if (primaryResult.error) {
  dotenv.config({ path: legacyEnvPath });
}

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});
