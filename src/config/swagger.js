const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API NyetorBankSampah (PWS)',
      version: '1.0.0',
      description:
        'Dokumentasi REST API untuk aplikasi Bank Sampah Karang Taruna Perumahan Mutiara Jaya Regency menggunakan Express.js, PostgreSQL, Sequelize ORM, dan JWT Authentication.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server',
      },
      // Nanti setelah deploy ke Vercel, tambahkan URL produksi di sini:
      // {
      //   url: 'https://nama-project-kamu.vercel.app',
      //   description: 'Production Server (Vercel)',
      // },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Masukkan Access Token JWT dari endpoint /api/auth/login',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Autentikasi, Register, Login, Refresh Token & Profil' },
      { name: 'Users', description: 'Manajemen data pengguna (CRUDS)' },
      { name: 'Categories', description: 'Master data kategori sampah (CRUDS)' },
      { name: 'Rewards', description: 'Master katalog reward/hadiah (CRUDS)' },
      { name: 'Deposits', description: 'Transaksi pengajuan & verifikasi setoran sampah' },
      { name: 'Redemptions', description: 'Transaksi penukaran poin reward & notifikasi Telegram' },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;