require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

sequelize
  .authenticate()
  .then(() => {
    console.log('Terhubung ke PostgreSQL via Sequelize:', process.env.DB_NAME);
    app.listen(PORT, () => {
      console.log(`Server NyetorBankSampah berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal koneksi Sequelize ke PostgreSQL:', err.message);
    process.exit(1);
  });