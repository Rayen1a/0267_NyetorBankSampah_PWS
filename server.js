require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

sequelize
  .authenticate()
  .then(() => {
    console.log('Terhubung ke PostgreSQL via Sequelize');
  })
  .catch((err) => {
    console.error('Gagal terhubung ke database:', err.message);
  });

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server NyetorBankSampah berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;