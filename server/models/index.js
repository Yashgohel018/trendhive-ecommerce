import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';
import User from './User.js';
import Product from './Product.js';
import Order from './Order.js';
import Coupon from './Coupon.js';
import Announcement from './Announcement.js';
import Review from './Review.js';
import Notification from './Notification.js';
import Admin from './Admin.js';

// Define relationships if necessary (optional for SQLite simplicity, JSON stores relation links)
// e.g. User.hasMany(Order, { foreignKey: 'userEmail', sourceKey: 'email' });
// Order.belongsTo(User, { foreignKey: 'userEmail', targetKey: 'email' });

const defaultProducts = [
  {
    id: 1,
    name: "Classic White Oxford Shirt",
    slug: "classic-white-oxford-shirt",
    brand: "Arrow",
    category: "Men",
    price: 1299,
    salePrice: 899,
    rating: 4.5,
    reviewCount: 248,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80"],
    colors: ["#FFFFFF", "#87CEEB", "#F5F5DC"],
    sizes: ["S", "M", "L", "XL"],
    isNew: false,
    inStock: true,
    tags: ["shirt", "men", "formal", "white"]
  },
  {
    id: 2,
    name: "Floral Midi Dress",
    slug: "floral-midi-dress",
    brand: "Zara",
    category: "Women",
    price: 2499,
    salePrice: 1699,
    rating: 4.7,
    reviewCount: 189,
    image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500&q=80"],
    colors: ["#FF69B4", "#F5F5F5", "#90EE90"],
    sizes: ["XS", "S", "M", "L"],
    isNew: true,
    inStock: true,
    tags: ["dress", "women", "floral", "midi"]
  },
  {
    id: 3,
    name: "Air Max Running Sneakers",
    slug: "air-max-running-sneakers",
    brand: "Nike",
    category: "Footwear",
    price: 6999,
    salePrice: 4999,
    rating: 4.8,
    reviewCount: 562,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"],
    colors: ["#000000", "#FFFFFF", "#FF4500"],
    sizes: ["7", "8", "9", "10", "11"],
    isNew: false,
    inStock: true,
    tags: ["sneakers", "shoes", "running", "sports"]
  },
  {
    id: 4,
    name: "Premium Denim Jacket",
    slug: "premium-denim-jacket",
    brand: "Levi's",
    category: "Men",
    price: 3499,
    salePrice: 2499,
    rating: 4.4,
    reviewCount: 134,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80"],
    colors: ["#4169E1", "#708090", "#000000"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    isNew: false,
    inStock: true,
    tags: ["jacket", "men", "denim"]
  },
  {
    id: 5,
    name: "Silk Wrap Blouse",
    slug: "silk-wrap-blouse",
    brand: "H&M",
    category: "Women",
    price: 1899,
    salePrice: 1299,
    rating: 4.3,
    reviewCount: 87,
    image: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=500&q=80"],
    colors: ["#FFF8DC", "#FFB6C1", "#E6E6FA"],
    sizes: ["XS", "S", "M", "L", "XL"],
    isNew: true,
    inStock: true,
    tags: ["blouse", "women", "silk"]
  },
  {
    id: 6,
    name: "Leather Crossbody Bag",
    slug: "leather-crossbody-bag",
    brand: "Coach",
    category: "Accessories",
    price: 8999,
    salePrice: 6499,
    rating: 4.9,
    reviewCount: 321,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80"],
    colors: ["#8B4513", "#000000", "#D2691E"],
    sizes: ["One Size"],
    isNew: false,
    inStock: true,
    tags: ["bag", "accessories", "leather"]
  },
  {
    id: 7,
    name: "Yoga Flex Leggings",
    slug: "yoga-flex-leggings",
    brand: "Adidas",
    category: "Sports",
    price: 2299,
    salePrice: 1499,
    rating: 4.6,
    reviewCount: 445,
    image: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500&q=80"],
    colors: ["#000000", "#2F4F4F", "#800080"],
    sizes: ["XS", "S", "M", "L"],
    isNew: false,
    inStock: true,
    tags: ["leggings", "sports", "yoga", "women"]
  },
  {
    id: 8,
    name: "Embroidered Kurta Set",
    slug: "embroidered-kurta-set",
    brand: "Fabindia",
    category: "Ethnic",
    price: 3999,
    salePrice: 2799,
    rating: 4.5,
    reviewCount: 198,
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500&q=80"],
    colors: ["#FF6347", "#4682B4", "#228B22"],
    sizes: ["S", "M", "L", "XL"],
    isNew: false,
    inStock: true,
    tags: ["kurta", "ethnic", "men", "suit"]
  },
  {
    id: 9,
    name: "Oversized Hoodie",
    slug: "oversized-hoodie",
    brand: "Uniqlo",
    category: "Men",
    price: 2199,
    salePrice: 1599,
    rating: 4.6,
    reviewCount: 310,
    image: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500&q=80"],
    colors: ["#808080", "#000000", "#F5F5F5"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    isNew: true,
    inStock: true,
    tags: ["hoodie", "men", "casual"]
  },
  {
    id: 10,
    name: "Structured Blazer",
    slug: "structured-blazer",
    brand: "Marks & Spencer",
    category: "Women",
    price: 4999,
    salePrice: 3499,
    rating: 4.7,
    reviewCount: 156,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80"],
    colors: ["#000000", "#8B8682", "#1C3A5E"],
    sizes: ["XS", "S", "M", "L", "XL"],
    isNew: false,
    inStock: true,
    tags: ["blazer", "formal", "women"]
  },
  {
    id: 11,
    name: "Canvas Backpack",
    slug: "canvas-backpack",
    brand: "Wildcraft",
    category: "Accessories",
    price: 1999,
    salePrice: 1399,
    rating: 4.4,
    reviewCount: 220,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80"],
    colors: ["#556B2F", "#000000", "#8B4513"],
    sizes: ["One Size"],
    isNew: false,
    inStock: true,
    tags: ["backpack", "accessories", "bag"]
  },
  {
    id: 12,
    name: "Linen Straight-Fit Trousers",
    slug: "linen-straight-fit-trousers",
    brand: "Raymond",
    category: "Men",
    price: 2799,
    salePrice: 1999,
    rating: 4.3,
    reviewCount: 98,
    image: "https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=500&q=80",
    images: ["https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=500&q=80"],
    colors: ["#F5F5DC", "#808080", "#000000"],
    sizes: ["28", "30", "32", "34", "36"],
    isNew: false,
    inStock: true,
    tags: ["trousers", "men", "linen", "formal"]
  }
];

export const initDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('[Database] Database schemas synchronized successfully.');

    // Seed Default Admin Profile
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
      await Admin.create({
        name: 'Super Admin',
        email: 'admin@trendhive.com',
        passwordHash: adminPasswordHash,
      });
      console.log('[Database] Seeded super admin profile.');
    }

    // Seed Coupons
    const couponCount = await Coupon.count();
    if (couponCount === 0) {
      await Coupon.bulkCreate([
        { code: 'TREND10', type: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0, isActive: true },
        { code: 'SHIVE20', type: 'PERCENTAGE', discountValue: 20, minOrderAmount: 1499, isActive: true },
        { code: 'LUCKY15', type: 'PERCENTAGE', discountValue: 15, minOrderAmount: 999, isActive: true },
      ]);
      console.log('[Database] Seeded default coupon codes.');
    }

    // Seed Products
    const productCount = await Product.count();
    if (productCount === 0) {
      await Product.bulkCreate(defaultProducts);
      console.log('[Database] Seeded mock products catalog.');
    }

    // Seed Default Users (Jane Doe)
    const userCount = await User.count();
    if (userCount === 0) {
      const passwordHash = await bcrypt.hash('Password@123', 10);
      await User.create({
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        phone: '9876543210',
        passwordHash,
        addresses: [
          {
            id: 'addr-1',
            fullName: 'Jane Doe',
            phone: '9876543210',
            addressLine1: '404 Web Dev Tower, Phase 2',
            addressLine2: 'Connaught Place',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            addressType: 'Work',
            isDefault: true,
          }
        ],
        loyaltyPoints: 650,
        pointsHistory: [
          { id: 'log-1', points: 100, type: 'earned', reason: 'Account Registration', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
          { id: 'log-2', points: 200, type: 'earned', reason: 'First Purchase Bonus', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
          { id: 'log-3', points: 350, type: 'earned', reason: 'Spent ₹3,500 on order TH-2026-84321', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() }
        ],
        referralCode: 'TH-JANE92',
        referredCount: 3,
        referralRewardsEarned: 1500,
      });
      console.log('[Database] Seeded customer profile Jane Doe.');
    }

    // Seed Default Orders (Jane Doe order history)
    const orderCount = await Order.count();
    if (orderCount === 0) {
      const janeOrders = [
        {
          orderId: 'TH-2026-84321',
          userEmail: 'jane@example.com',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'DELIVERED',
          total: 2598,
          payment: 'razorpay',
          delivery: 'standard',
          couponCode: 'TREND10',
          address: {
            fullName: 'Jane Doe',
            phone: '9876543210',
            addressLine1: '404 Web Dev Tower, Phase 2',
            addressLine2: 'Connaught Place',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            addressType: 'Work',
            isDefault: true,
          },
          items: [
            {
              id: 1,
              name: "Classic White Oxford Shirt",
              brand: "Arrow",
              price: 1299,
              salePrice: 899,
              image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80",
              size: "M",
              color: "#FFFFFF",
              quantity: 1,
            },
            {
              id: 2,
              name: "Floral Midi Dress",
              brand: "Zara",
              price: 2499,
              salePrice: 1699,
              image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500&q=80",
              size: "S",
              color: "#FF69B4",
              quantity: 1,
            }
          ]
        },
        {
          orderId: 'TH-2026-92182',
          userEmail: 'jane@example.com',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'PROCESSING',
          total: 4999,
          payment: 'stripe',
          delivery: 'express',
          address: {
            fullName: 'Jane Doe',
            phone: '9876543210',
            addressLine1: '404 Web Dev Tower, Phase 2',
            addressLine2: 'Connaught Place',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            addressType: 'Work',
            isDefault: true,
          },
          items: [
            {
              id: 3,
              name: "Air Max Running Sneakers",
              brand: "Nike",
              price: 6999,
              salePrice: 4999,
              image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
              size: "9",
              color: "#000000",
              quantity: 1,
            }
          ]
        }
      ];

      await Order.bulkCreate(janeOrders);
      
      // Update coupons stats based on seeded orders
      const trend10 = await Coupon.findByPk('TREND10');
      if (trend10) {
        await trend10.update({
          timesUsed: 1,
          totalDiscountsClaimed: 260, // 10% of order 1 subtotal
          revenuesGenerated: 2598
        });
      }

      console.log('[Database] Seeded Jane Doe order history & coupon ROI metrics.');
    }

    // Seed Announcements
    const announcementCount = await Announcement.count();
    if (announcementCount === 0) {
      await Announcement.create({
        text: '🔥 Summer Sale is Live! Get 10% off with coupon code TREND10. Free shipping above ₹999!',
        startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true
      });
      console.log('[Database] Seeded active announcement banner.');
    }

    // Seed Notifications
    const notificationCount = await Notification.count();
    if (notificationCount === 0) {
      await Notification.bulkCreate([
        {
          id: 'ntf-1',
          title: 'Welcome to TrendHive! 🎉',
          message: 'Thank you for choosing TrendHive. Explore our latest summer collection and enjoy free shipping above ₹999!',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          read: false,
          userEmail: 'all',
          type: 'general'
        },
        {
          id: 'ntf-2',
          title: 'Points Credited: First Purchase 🌟',
          message: 'Congratulations! You earned 200 Loyalty Points for completing your first purchase on TrendHive.',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          read: true,
          userEmail: 'jane@example.com',
          type: 'points'
        },
        {
          id: 'ntf-3',
          title: 'Order Delivered Successfully 📦',
          message: 'Your order TH-2026-84321 containing Arrow Classic Shirt and Zara Dress has been delivered.',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          read: true,
          userEmail: 'jane@example.com',
          type: 'order'
        }
      ]);
      console.log('[Database] Seeded default system notifications.');
    }

  } catch (error) {
    console.error('[Database] Sync or Seed failed:', error);
  }
};

export {
  User,
  Product,
  Order,
  Coupon,
  Announcement,
  Review,
  Notification,
  Admin
};
