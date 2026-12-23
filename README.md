# NyetorBankSampah Backend API (PWS)

REST API untuk aplikasi Bank Sampah Karang Taruna **Perumahan Mutiara Jaya Regency**. Dibangun menggunakan **Node.js, Express.js, PostgreSQL, Sequelize ORM, JWT Authentication (Access & Refresh Token), Swagger UI**, dan integrasi **Telegram Bot API**.

## 1. Requirement

- **Node.js** v18+ (direkomendasikan v20+ / v24)
- **PostgreSQL** (lokal atau **Supabase** untuk deployment)
- **npm**
- **Git**

### Tech Stack Utama
- Express.js
- PostgreSQL (`pg`, `pg-hstore`) & **Sequelize ORM**
- `bcrypt` & `jsonwebtoken` (Access Token + Refresh Token)
- `swagger-ui-express` & `swagger-jsdoc`
- `cors` & `dotenv`
- Telegram Bot API (notifikasi persetujuan/penolakan reward)

---

## 2. Menjalankan di Lokal

1. **Clone repository**
   ```bash
   git clone [https://github.com/Rayen1a/0267_NyetorBankSampah_PWS.git](https://github.com/Rayen1a/0267_NyetorBankSampah_PWS.git)
   cd 0267_NyetorBankSampah_PWS

- **Live API (Vercel):** https://0267-nyetor-bank-sampah-pws.vercel.app
- **Swagger UI:** https://0267-nyetor-bank-sampah-pws.vercel.app/api-docs
- **ERD & Use Case:** https://drive.google.com/file/d/1BTtFVIso_Jm2zAyifWt3GgwdLYomdVGV/view?usp=sharing