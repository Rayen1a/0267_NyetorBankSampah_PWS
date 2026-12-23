const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

const useSSL =
  process.env.DB_SSL === 'true' ||
  Boolean(process.env.DATABASE_URL);

const dialectOptions = useSSL
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    }
  : {};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      dialectModule: pg,
      dialectOptions,
      logging: false,
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        dialectModule: pg,
        dialectOptions,
        logging: false,
      }
    );

module.exports = sequelize;