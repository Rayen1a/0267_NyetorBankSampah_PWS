const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const RewardItem = sequelize.define(
  'RewardItem',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama_reward: { type: DataTypes.STRING(100), allowNull: false },
    poin_dibutuhkan: { type: DataTypes.INTEGER, allowNull: false },
    stok: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'reward_items',
    timestamps: false,
  }
);

module.exports = RewardItem;