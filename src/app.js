const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const rewardRoutes = require('./routes/rewardRoutes');
const depositRoutes = require('./routes/depositRoutes');
const redemptionRoutes = require('./routes/redemptionRoutes');

const app = express();

app.use(cors());
app.use(express.json());

const swaggerUiOptions = {
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css',
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.min.js',
  ],
};

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API NyetorBankSampah berjalan normal.',
    docs: '/api-docs',
  });
});

// Dokumentasi Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// Endpoint API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/deposits', depositRoutes);
app.use('/api/redemptions', redemptionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} tidak ditemukan.`,
  });
});

module.exports = app;