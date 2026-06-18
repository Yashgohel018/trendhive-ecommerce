import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const User = sequelize.define('User', {
  email: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    }
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: true, // Nullable for Google login users
  },
  addresses: {
    type: DataTypes.JSON, // Stores array of address objects
    defaultValue: [],
  },
  loyaltyPoints: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  pointsHistory: {
    type: DataTypes.JSON, // Stores logs of points transactions
    defaultValue: [],
  },
  referralCode: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  referredCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  referralRewardsEarned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  avatar: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isGoogleUser: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isBanned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
}, {
  timestamps: true,
});

export default User;
