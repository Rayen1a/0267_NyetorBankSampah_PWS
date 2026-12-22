const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Deposit = sequelize.define(
  'Deposit',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    estimasi_berat_kg: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    berat_aktual_kg: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    poin_didapat: { type: DataTypes.INTEGER, allowNull: true },
    catatan: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING(30), defaultValue: 'Menunggu' },
  },
  {
    tableName: 'deposits',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = Deposit;