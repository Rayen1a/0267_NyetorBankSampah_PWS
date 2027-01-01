// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { nama, blok_rumah, telegram_chat_id } = req.body;

    if (!nama || nama.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap wajib diisi (minimal 3 karakter).',
      });
    }
    if (!blok_rumah || blok_rumah.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Alamat blok rumah wajib diisi.',
      });
    }
    const chatIdRegex = /^-?\d+$/;
    if (!telegram_chat_id || !chatIdRegex.test(String(telegram_chat_id).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Telegram Chat ID wajib diisi dengan angka yang valid.',
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    await user.update({
      nama: nama.trim(),
      blok_rumah: blok_rumah.trim(),
      telegram_chat_id: String(telegram_chat_id).trim(),
    });

    return res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: {
        id: user.id,
        nama: user.nama,
        blok_rumah: user.blok_rumah,
        email: user.email,
        role: user.role,
        telegram_chat_id: user.telegram_chat_id,
        total_poin: user.total_poin,
        total_berat_kg: parseFloat(user.total_berat_kg),
        created_at: user.created_at,
      },
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil pengguna.',
    });
  }
};

module.exports = { register, login, refresh, getProfile, updateProfile };