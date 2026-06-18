import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  orderId: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
  },
  userEmail: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'PROCESSING', // 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURN_REQUESTED' | 'RETURN_APPROVED'
  },
  total: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  payment: {
    type: DataTypes.STRING,
    allowNull: false, // 'razorpay' | 'stripe' | 'cod'
  },
  delivery: {
    type: DataTypes.STRING,
    allowNull: false, // 'standard' | 'express'
  },
  address: {
    type: DataTypes.JSON, // Stores shipping address details
    allowNull: false,
  },
  items: {
    type: DataTypes.JSON, // Stores array of cart item details
    allowNull: false,
  },
  couponCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  trackingDetails: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  returnDetails: {
    type: DataTypes.JSON,
    allowNull: true,
  }
}, {
  timestamps: true,
});

export default Order;
