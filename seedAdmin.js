require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User } = require('./src/models');

const seedAdmin = async () => {
  try {
    await sequelize.authenticate();

    const adminEmail = 'admin@nyetorbanksampah.id';
    const existing = await User.findOne({ where: { email: adminEmail } });

    if (existing) {
      console.log('Akun admin sudah tersedia:', adminEmail);
      return process.exit(0);
    }

    const passwordHash = await bcrypt.hash('admin123', 10);
    await User.create({
      nama: 'Admin Karang Taruna MJR',
      blok_rumah: 'Pos Karang Taruna',
      email: adminEmail,
      password_hash: passwordHash,
      role: 'admin',
      telegram_chat_id: '0',
      total_poin: 0,
      total_berat_kg: 0.0,
    });

    console.log('Akun admin berhasil dibuat:', adminEmail);
    process.exit(0);
  } catch (err) {
    console.error('Gagal menjalankan seedAdmin:', err.message);
    process.exit(1);
  }
};

seedAdmin();