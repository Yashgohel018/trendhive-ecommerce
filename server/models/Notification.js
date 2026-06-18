import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  userEmail: {
    type: DataTypes.STRING,
    allowNull: false, // can be 'guest', 'all', or specific user's email
  },
  type: {
    type: DataTypes.STRING,
    defaultValue: 'general', // 'general' | 'points' | 'order'
  }
}, {
  timestamps: true,
});

export default Notification;
