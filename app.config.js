// Membaca app.json, lalu menambahkan baseUrl untuk GitHub Pages saat build (EXPO_BASE_URL diisi oleh workflow).
// Di komputer sendiri variabel ini kosong, jadi aplikasi tetap jalan di http://localhost:8081.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...(config.experiments || {}),
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
