const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const TrashCategory = sequelize.define(
  'TrashCategory',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama_kategori: { type: DataTypes.STRING(100), allowNull: false },
    poin_per_kg: { type: DataTypes.INTEGER, allowNull: false },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'trash_categories',
    timestamps: false,
  }
);

module.exports = TrashCategory;