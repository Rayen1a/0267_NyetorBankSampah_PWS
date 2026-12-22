const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const RewardRedemption = sequelize.define(
  'RewardRedemption',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    reward_item_id: { type: DataTypes.INTEGER, allowNull: false },
    poin_ditukar: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(40), defaultValue: 'Menunggu' },
    alasan_penolakan: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'reward_redemptions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = RewardRedemption;