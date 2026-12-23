const sendTelegramMessage = async (chatId, text) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId || String(chatId) === '0') {
    console.warn('Telegram dilewati: token atau chat_id belum valid.');
    return { sent: false, reason: 'Token atau chat_id belum valid' };
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: String(chatId),
        text,
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('Telegram API error:', data.description);
      return { sent: false, reason: data.description };
    }
    return { sent: true };
  } catch (err) {
    console.error('Gagal mengirim notifikasi Telegram:', err.message);
    return { sent: false, reason: err.message };
  }
};

module.exports = { sendTelegramMessage };