const sequelize = require('../config/sequelize');
const User = require('./User');
const TrashCategory = require('./TrashCategory');
const RewardItem = require('./RewardItem');
const Deposit = require('./Deposit');
const RewardRedemption = require('./RewardRedemption');

// Relasi User <-> Deposit (1:N)
User.hasMany(Deposit, { foreignKey: 'user_id', as: 'deposits' });
Deposit.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Relasi TrashCategory <-> Deposit (1:N)
TrashCategory.hasMany(Deposit, { foreignKey: 'category_id', as: 'deposits' });
Deposit.belongsTo(TrashCategory, { foreignKey: 'category_id', as: 'category' });

// Relasi User <-> RewardRedemption (1:N)
User.hasMany(RewardRedemption, { foreignKey: 'user_id', as: 'redemptions' });
RewardRedemption.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Relasi RewardItem <-> RewardRedemption (1:N)
RewardItem.hasMany(RewardRedemption, { foreignKey: 'reward_item_id', as: 'redemptions' });
RewardRedemption.belongsTo(RewardItem, { foreignKey: 'reward_item_id', as: 'reward_item' });

module.exports = {
  sequelize,
  User,
  TrashCategory,
  RewardItem,
  Deposit,
  RewardRedemption,
};