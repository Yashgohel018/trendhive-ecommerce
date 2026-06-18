import express from 'express';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { sendOTPEmail } from '../services/emailService.js';
import {
  User,
  Product,
  Order,
  Coupon,
  Announcement,
  Review,
  Notification,
  Admin
} from '../models/index.js';

const router = express.Router();

// Helper to push in-app notification
const addNotification = async (title, message, userEmail, type = 'general') => {
  const id = `ntf-${Math.floor(100000 + Math.random() * 900000)}`;
  try {
    await Notification.create({
      id,
      title,
      message,
      userEmail,
      type,
      read: false,
      date: new Date()
    });
  } catch (err) {
    console.error('[Notification Helper Error]:', err);
  }
};

// ─── AUTHENTICATION ROUTES ───────────────────────────────────────────────

// 1. Temporary in-memory registration store for simulated SMS/Email OTP flow
const tempRegisterSessions = new Map();
const tempAdminSessions = new Map();

router.post('/auth/register', async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    // Check if email or phone is already registered
    const emailExists = await User.findOne({ where: { email: { [Op.like]: email } } });
    if (emailExists) {
      return res.status(400).json({ error: 'Email is already registered' });
    }

    const phoneExists = await User.findOne({ where: { phone } });
    if (phoneExists) {
      return res.status(400).json({ error: 'Phone number is already registered' });
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in temp sessions map
    tempRegisterSessions.set(email, { fullName, email, phone, password, otp });

    console.log(`[AUTH] Registration OTP generated for ${email}: ${otp}`);

    // Send OTP via SMTP
    await sendOTPEmail(email, otp, false);

    return res.json({ message: 'OTP Sent successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

router.post('/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const session = tempRegisterSessions.get(email);

    if (!session) {
      return res.status(400).json({ error: 'Registration session expired or not found' });
    }

    if (session.otp !== otp) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    // Hash password and insert user in DB
    const passwordHash = await bcrypt.hash(session.password, 10);
    const cleanedName = session.fullName.replace(/\s+/g, '').toUpperCase().substring(0, 5);
    const referralCode = `TH-${cleanedName}${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser = await User.create({
      email: session.email,
      fullName: session.fullName,
      phone: session.phone,
      passwordHash,
      loyaltyPoints: 100, // 100 registration bonus points
      pointsHistory: [
        { id: 'log-reg', points: 100, type: 'earned', reason: 'Account Registration', date: new Date().toISOString() }
      ],
      referralCode,
      referredCount: 0,
      referralRewardsEarned: 0,
      addresses: [],
    });

    // Clean up temp session
    tempRegisterSessions.delete(email);

    // Push notification
    await addNotification('Welcome to TrendHive! 🎉', 'Thank you for registering. You earned 100 bonus loyalty points!', email, 'points');

    // Return profile without password hash
    const userProfile = newUser.toJSON();
    delete userProfile.passwordHash;

    return res.json({ message: 'Account verified successfully', user: userProfile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during verification' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email: { [Op.like]: email } } });

    if (!user) {
      return res.status(400).json({ error: 'No account found with this email' });
      return res.status(400).redirect('/auth/login');
    }

    if (user.isBanned) {
      return res.status(403).json({ error: 'Your account has been banned by the Administrator.' });
    }

    if (user.isGoogleUser && !user.passwordHash) {
      return res.status(400).json({ error: 'This account is linked with Google Sign-in. Please sign in using Google.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    const userProfile = user.toJSON();
    delete userProfile.passwordHash;

    return res.json({ message: 'Login successful', user: userProfile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

router.post('/auth/login-google', async (req, res) => {
  try {
    const googleUser = req.body; // { email, fullName, avatar }
    let user = await User.findOne({ where: { email: { [Op.like]: googleUser.email } } });

    if (!user) {
      // Create new user profile linked to Google auth
      const cleanedName = (googleUser.fullName || 'USER').replace(/\s+/g, '').toUpperCase().substring(0, 5);
      const referralCode = `TH-${cleanedName}${Math.floor(1000 + Math.random() * 9000)}`;

      user = await User.create({
        email: googleUser.email.toLowerCase(),
        fullName: googleUser.fullName,
        avatar: googleUser.avatar,
        isGoogleUser: true,
        loyaltyPoints: 100,
        pointsHistory: [
          { id: 'log-google', points: 100, type: 'earned', reason: 'Account Registration (Google)', date: new Date().toISOString() }
        ],
        referralCode,
        referredCount: 0,
        referralRewardsEarned: 0,
        addresses: [],
      });

      await addNotification('Welcome to TrendHive! 🎉', 'Thank you for registering. You earned 100 bonus loyalty points!', user.email, 'points');
    } else {
      if (user.isBanned) {
        return res.status(403).json({ error: 'Your account has been banned by the Administrator.' });
      }
      // Sync Google profile elements
      await user.update({
        fullName: googleUser.fullName || user.fullName,
        avatar: googleUser.avatar || user.avatar,
        isGoogleUser: true
      });
    }

    const userProfile = user.toJSON();
    delete userProfile.passwordHash;

    return res.json({ message: 'Google Login successful', user: userProfile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during Google login' });
  }
});

router.post('/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email: { [Op.like]: email } } });

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    const token = Math.random().toString(36).substring(2, 10).toUpperCase();
    console.log(`[AUTH] Password reset token for ${email}: ${token}`);

    return res.json({ message: 'Mock reset email sent', token, email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    const user = await User.findOne({ where: { email: { [Op.like]: email } } });

    if (!user) {
      return res.status(404).json({ error: 'No account found' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await user.update({ passwordHash, isGoogleUser: false });

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── ADMIN AUTHENTICATION ROUTES (EMAIL/PASSWORD & OTP FORGOT PASSWORD) ───

router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ where: { email: { [Op.like]: email } } });
    if (!admin) {
      return res.status(400).json({ error: 'No admin account found with that email' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    return res.json({
      message: 'Login successful',
      user: {
        email: admin.email,
        name: admin.name
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during admin login' });
  }
});

router.post('/admin/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    let admin = await Admin.findOne({ where: { email: { [Op.like]: email } } });
    if (!admin) {
      admin = await Admin.findOne();
    }
    if (!admin) {
      return res.status(400).json({ error: 'No admin account found' });
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store temporarily for 10 minutes
    tempAdminSessions.set(email.toLowerCase(), {
      email: email.toLowerCase(),
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000
    });

    console.log(`[ADMIN AUTH] Password Reset OTP generated for ${email}: ${otp}`);

    // Send email via SMTP
    const emailSent = await sendOTPEmail(email, otp, true);
    if (!emailSent) {
      console.warn(`[ADMIN AUTH] Failed to send email to ${email}`);
    }

    const isMock = !(process.env.SMTP_USER && process.env.SMTP_PASS);
    return res.json({
      message: 'OTP verification code sent successfully',
      ...(isMock ? { otp } : {}),
      email
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during OTP request' });
  }
});

router.post('/admin/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const session = tempAdminSessions.get(email?.toLowerCase());

    if (!session) {
      return res.status(400).json({ error: 'Verification session expired or not found' });
    }

    if (Date.now() > session.expiresAt) {
      tempAdminSessions.delete(email.toLowerCase());
      return res.status(400).json({ error: 'Verification code has expired' });
    }

    // Find the Admin in the database
    let admin = await Admin.findOne({ where: { email: { [Op.like]: email } } });
    if (!admin) {
      admin = await Admin.findOne();
      if (admin) {
        await admin.update({ email: email.toLowerCase() });
      }
    }

    if (!admin) {
      return res.status(400).json({ error: 'Admin account not found' });
    }

    return res.json({
      message: 'OTP verified successfully',
      user: {
        email: admin.email,
        name: admin.name
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during OTP verification' });
  }
});

router.post('/admin/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const session = tempAdminSessions.get(email?.toLowerCase());

    if (!session) {
      return res.status(400).json({ error: 'Verification session expired or not found' });
    }

    if (session.otp !== otp?.trim()) {
      return res.status(400).json({ error: 'Verification code does not match' });
    }

    if (Date.now() > session.expiresAt) {
      tempAdminSessions.delete(email.toLowerCase());
      return res.status(400).json({ error: 'Verification code has expired' });
    }

    let admin = await Admin.findOne({ where: { email: { [Op.like]: email } } });
    if (!admin) {
      admin = await Admin.findOne();
    }
    if (!admin) {
      return res.status(400).json({ error: 'Admin account not found' });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await admin.update({ passwordHash, email: email.toLowerCase() });
    console.log(`[ADMIN AUTH] Password reset permanently for admin ${email}`);

    // Clean up temporary session
    tempAdminSessions.delete(email.toLowerCase());

    return res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during password reset' });
  }
});

router.put('/auth/profile', async (req, res) => {
  try {
    const { email, details } = req.body;
    const user = await User.findOne({ where: { email: { [Op.like]: email } } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update(details);
    const userProfile = user.toJSON();
    delete userProfile.passwordHash;

    return res.json({ message: 'Profile updated successfully', user: userProfile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// ─── ADMIN USERS MANAGEMENT ROUTES ────────────────────────────────────────

router.get('/users', async (req, res) => {
  try {
    const list = await User.findAll({ order: [['createdAt', 'DESC']] });
    const sanitizedList = list.map(u => {
      const uJson = u.toJSON();
      delete uJson.passwordHash;
      return uJson;
    });
    return res.json(sanitizedList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading users' });
  }
});

router.post('/users/:email/toggle-ban', async (req, res) => {
  try {
    const user = await User.findOne({ where: { email: { [Op.like]: req.params.email } } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update({ isBanned: !user.isBanned });
    console.log(`[ADMIN] Toggled ban for user: ${user.email} (Banned: ${user.isBanned})`);
    
    const sanitizedUser = user.toJSON();
    delete sanitizedUser.passwordHash;
    return res.json(sanitizedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error toggling user ban status' });
  }
});


// ─── PRODUCT CATALOG ROUTES ───────────────────────────────────────────────

router.get('/products', async (req, res) => {
  try {
    const list = await Product.findAll({ order: [['id', 'DESC']] });
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading catalog' });
  }
});

router.get('/products/:slugOrId', async (req, res) => {
  try {
    const param = req.params.slugOrId;
    let product;
    if (isNaN(param)) {
      product = await Product.findOne({ where: { slug: param } });
    } else {
      product = await Product.findByPk(Number(param));
    }

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading product' });
  }
});

// Admin Product CRUD
router.post('/products', async (req, res) => {
  try {
    const productData = req.body;
    const allProducts = await Product.findAll();
    const nextId = allProducts.length > 0 ? Math.max(...allProducts.map(p => Number(p.id))) + 1 : 1;
    const slug = (productData.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const newProduct = await Product.create({
      ...productData,
      id: nextId,
      slug,
      rating: 5.0,
      reviewCount: 0,
      isNew: true,
      inStock: true
    });

    console.log(`[ADMIN] Created product: ${newProduct.name} (ID: ${newProduct.id})`);
    return res.json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating product' });
  }
});

router.put('/announcements/:id', async (req, res) => {
  try {
    const { text, link, startDate, endDate, isActive } = req.body;
    const ann = await Announcement.findByPk(Number(req.params.id));
    if (!ann) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await ann.update({
      text: text !== undefined ? text : ann.text,
      link: link !== undefined ? link : ann.link,
      startDate: startDate !== undefined ? startDate : ann.startDate,
      endDate: endDate !== undefined ? endDate : ann.endDate,
      isActive: isActive !== undefined ? isActive : ann.isActive
    });

    console.log(`[ADMIN] Updated announcement ID: ${ann.id}`);
    return res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating announcement' });
  }
});

router.post('/announcements/:id/toggle', async (req, res) => {
  try {
    const ann = await Announcement.findByPk(Number(req.params.id));
    if (!ann) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await ann.update({ isActive: !ann.isActive });
    console.log(`[ADMIN] Toggled announcement ID: ${ann.id} (Active: ${ann.isActive})`);
    return res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error toggling announcement' });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await product.update(req.body);
    console.log(`[ADMIN] Updated product ID: ${product.id}`);
    return res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating product' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await product.destroy();
    console.log(`[ADMIN] Deleted product ID: ${req.params.id}`);
    return res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting product' });
  }
});

router.post('/products/bulk-upload', async (req, res) => {
  try {
    const { products: items } = req.body;
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Invalid payload - items must be an array' });
    }

    const allProducts = await Product.findAll();
    let currentMaxId = allProducts.length > 0 ? Math.max(...allProducts.map(p => Number(p.id))) : 0;

    const preparedItems = items.map((p, index) => {
      currentMaxId += 1;
      const slug = (p.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${currentMaxId}`;
      return {
        ...p,
        id: currentMaxId,
        slug,
        rating: 5.0,
        reviewCount: 0,
        isNew: true,
        inStock: true,
      };
    });

    const bulked = await Product.bulkCreate(preparedItems);
    console.log(`[ADMIN] Bulk uploaded ${bulked.length} products`);
    return res.json({ message: `Successfully imported ${bulked.length} products`, products: bulked });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during bulk upload' });
  }
});


// ─── ORDER MANAGEMENT ROUTES ─────────────────────────────────────────────

router.get('/orders', async (req, res) => {
  try {
    const { email } = req.query;
    let list;
    if (email) {
      list = await Order.findAll({ where: { userEmail: { [Op.like]: email } }, order: [['createdAt', 'DESC']] });
    } else {
      list = await Order.findAll({ order: [['createdAt', 'DESC']] });
    }
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving orders' });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const { address, delivery, payment, total, items, couponCode, userEmail } = req.body;
    const randomId = Math.floor(10000 + Math.random() * 90000);
    const orderId = `TH-2026-${randomId}`;

    const newOrder = await Order.create({
      orderId,
      userEmail,
      date: new Date(),
      status: payment === 'cod' ? 'PROCESSING' : 'PAYMENT_CONFIRMED',
      total,
      payment,
      delivery,
      address,
      items,
      couponCode: couponCode || null
    });

    console.log(`[ORDERS] Created order: ${orderId} for ${userEmail}`);

    // Update customer loyalty points if logged in
    if (userEmail && userEmail !== 'guest') {
      const user = await User.findOne({ where: { email: { [Op.like]: userEmail } } });
      if (user) {
        // 1. Calculate points earned (10 points per ₹100 spent)
        const pointsEarned = Math.floor(total / 100) * 10;

        // 2. Adjust points logs
        if (pointsEarned > 0) {
          const currentPoints = user.loyaltyPoints || 0;
          const newPoints = currentPoints + pointsEarned;
          const transactionLog = {
            id: `log-${Math.floor(100000 + Math.random() * 900000)}`,
            points: pointsEarned,
            type: 'earned',
            reason: `Spent ₹${total} on order ${orderId}`,
            date: new Date().toISOString()
          };
          const pointsHistory = [transactionLog, ...(user.pointsHistory || [])];

          await user.update({
            loyaltyPoints: newPoints,
            pointsHistory
          });

          await addNotification(
            'Points Credited! 🌟',
            `You earned ${pointsEarned} loyalty points on your purchase of order: ${orderId}`,
            userEmail,
            'points'
          );
        }
      }
    }

    // Update coupon ROI statistics if a coupon code was used
    if (couponCode) {
      const coupon = await Coupon.findByPk(couponCode.toUpperCase().trim());
      if (coupon) {
        // Calculate discount amount for total discounts calculation (discountValue percentage)
        const discountAmt = Math.round(total * (coupon.discountValue / 100));
        await coupon.update({
          timesUsed: (coupon.timesUsed || 0) + 1,
          totalDiscountsClaimed: (coupon.totalDiscountsClaimed || 0) + discountAmt,
          revenuesGenerated: (coupon.revenuesGenerated || 0) + total
        });
        console.log(`[ORDERS] Updated ROI metrics for coupon code: ${coupon.code}`);
      }
    }

    // Add general order notifications
    await addNotification(
      'Order Placed Successfully! 🛒',
      `Your order ${orderId} for ₹${total} has been received.`,
      userEmail || 'guest',
      'order'
    );

    return res.json(newOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error placing order' });
  }
});

router.post('/orders/cancel/:orderId', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!['PENDING', 'PAYMENT_CONFIRMED', 'PROCESSING'].includes(order.status)) {
      return res.status(400).json({ error: 'This order is already shipped or completed and cannot be cancelled' });
    }

    await order.update({ status: 'CANCELLED' });
    console.log(`[ORDERS] Cancelled order ID: ${order.orderId}`);

    await addNotification(
      'Order Cancelled 🚫',
      `Your order ${order.orderId} has been successfully cancelled.`,
      order.userEmail,
      'order'
    );

    return res.json({ message: 'Order cancelled successfully', order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error cancelling order' });
  }
});

router.post('/orders/return/:orderId', async (req, res) => {
  try {
    const { returnItems, reason, notes, type } = req.body;
    const order = await Order.findByPk(req.params.orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({
      status: 'RETURN_REQUESTED',
      returnDetails: {
        items: returnItems,
        reason,
        notes,
        type,
        requestedAt: new Date().toISOString()
      }
    });

    console.log(`[ORDERS] Return requested for order ID: ${order.orderId}`);

    await addNotification(
      'Return Requested 📦',
      `A return request has been submitted for order ${order.orderId}.`,
      order.userEmail,
      'order'
    );

    return res.json({ message: 'Return request submitted successfully', order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error requesting return' });
  }
});

// Admin Status Actions
router.put('/orders/status/:orderId', async (req, res) => {
  try {
    const { status, trackingDetails } = req.body;
    const order = await Order.findByPk(req.params.orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({ status, trackingDetails });
    console.log(`[ADMIN] Order status updated: ${order.orderId} -> ${status}`);

    // Notify user with custom text
    const messages = {
      PROCESSING: { title: 'Order is Being Prepared', msg: `Great news! Your order ${order.orderId} is now being processed and packed.` },
      SHIPPED: { title: 'Your Order Has Been Shipped!', msg: `Your order ${order.orderId} is on its way!${trackingDetails ? ` Tracking ID: ${trackingDetails}` : ''} Expected delivery in 3-5 days.` },
      DELIVERED: { title: 'Order Delivered Successfully', msg: `Your order ${order.orderId} has been delivered. We hope you love it!` },
      CANCELLED: { title: 'Order Cancelled', msg: `Your order ${order.orderId} has been cancelled. A refund will be processed within 5-7 business days.` },
      RETURN_APPROVED: { title: 'Return Request Approved', msg: `Your return request for ${order.orderId} has been approved. Please ship the item back within 48 hours.` },
    };

    const notif = messages[status] || { title: `Order Updated: ${status}`, msg: `Your order ${order.orderId} status has been updated to ${status}.` };

    await addNotification(notif.title, notif.msg, order.userEmail, 'order');

    return res.json({ message: 'Status updated successfully', order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating order' });
  }
});


// ─── COUPON CAMPAIGN ROUTES ──────────────────────────────────────────────

router.get('/coupons', async (req, res) => {
  try {
    const list = await Coupon.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading coupons' });
  }
});

router.post('/coupons', async (req, res) => {
  try {
    const { code, type, discountValue, minOrderAmount } = req.body;
    const exists = await Coupon.findByPk(code.toUpperCase().trim());
    if (exists) {
      return res.status(400).json({ error: `Coupon code "${code}" already exists.` });
    }

    const newCoupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      type,
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount) || 0,
      isActive: true,
    });

    console.log(`[ADMIN] Created coupon: ${newCoupon.code}`);
    return res.json(newCoupon);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating coupon' });
  }
});

router.post('/coupons/toggle/:code', async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.code.toUpperCase().trim());
    if (!coupon) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    await coupon.update({ isActive: !coupon.isActive });
    console.log(`[ADMIN] Toggled coupon code: ${coupon.code} (Active: ${coupon.isActive})`);
    return res.json(coupon);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error toggling coupon' });
  }
});


// ─── ANNOUNCEMENT BANNER ROUTES ──────────────────────────────────────────

router.get('/announcements', async (req, res) => {
  try {
    const list = await Announcement.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading announcements' });
  }
});

router.post('/announcements', async (req, res) => {
  try {
    const { text, link, startDate, endDate } = req.body;
    const ann = await Announcement.create({
      text,
      link: link || null,
      startDate: startDate || null,
      endDate: endDate || null,
      isActive: true
    });

    console.log(`[ADMIN] Added announcement ID: ${ann.id}`);
    return res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating announcement' });
  }
});

router.delete('/announcements/:id', async (req, res) => {
  try {
    const ann = await Announcement.findByPk(Number(req.params.id));
    if (!ann) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await ann.destroy();
    console.log(`[ADMIN] Deleted announcement ID: ${req.params.id}`);
    return res.json({ message: 'Announcement deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting announcement' });
  }
});


// ─── CUSTOMER REVIEWS ROUTES ─────────────────────────────────────────────

router.get('/reviews', async (req, res) => {
  try {
    const list = await Review.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading reviews' });
  }
});

router.get('/reviews/product/:productId', async (req, res) => {
  try {
    const list = await Review.findAll({
      where: { productId: Number(req.params.productId) },
      order: [['createdAt', 'DESC']]
    });
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading reviews' });
  }
});

router.post('/reviews', async (req, res) => {
  try {
    const { productId, userId, userName, userAvatar, rating, title, body } = req.body;

    // Check duplication
    const alreadyReviewed = await Review.findOne({
      where: { productId, userId }
    });
    if (alreadyReviewed) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const id = `rev-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
    const newReview = await Review.create({
      id,
      productId,
      userId,
      userName,
      userAvatar,
      rating: Number(rating),
      title,
      body,
      helpful: 0,
      helpfulBy: [],
    });

    console.log(`[REVIEWS] Created review ID: ${newReview.id} for product ID: ${productId}`);

    // Recalculate average ratings on the product
    const productReviews = await Review.findAll({ where: { productId } });
    const count = productReviews.length;
    const average = productReviews.reduce((sum, r) => sum + r.rating, 0) / count;

    const product = await Product.findByPk(productId);
    if (product) {
      await product.update({
        reviewCount: count,
        rating: Math.round(average * 10) / 10
      });
      console.log(`[REVIEWS] Updated product details: ID ${product.id} rating is now ${product.rating}`);
    }

    return res.json(newReview);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error posting review' });
  }
});

router.delete('/reviews/:id', async (req, res) => {
  try {
    const rev = await Review.findByPk(req.params.id);
    if (!rev) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const { productId } = rev;
    await rev.destroy();

    // Recalculate average ratings
    const productReviews = await Review.findAll({ where: { productId } });
    const count = productReviews.length;
    const average = count === 0 ? 5.0 : productReviews.reduce((sum, r) => sum + r.rating, 0) / count;

    const product = await Product.findByPk(productId);
    if (product) {
      await product.update({
        reviewCount: count,
        rating: Math.round(average * 10) / 10
      });
    }

    return res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting review' });
  }
});

router.post('/reviews/helpful/:id', async (req, res) => {
  try {
    const { email } = req.body;
    const rev = await Review.findByPk(req.params.id);
    if (!rev) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const list = rev.helpfulBy || [];
    if (list.includes(email)) {
      return res.status(400).json({ error: 'You have already marked this review as helpful' });
    }

    await rev.update({
      helpful: (rev.helpful || 0) + 1,
      helpfulBy: [...list, email]
    });

    return res.json(rev);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating helpful count' });
  }
});


// ─── IN-APP NOTIFICATIONS ROUTES ─────────────────────────────────────────

router.get('/notifications', async (req, res) => {
  try {
    const { email } = req.query;
    let list;
    if (email) {
      list = await Notification.findAll({
        where: {
          userEmail: {
            [Op.or]: ['all', email]
          }
        },
        order: [['date', 'DESC']]
      });
    } else {
      list = await Notification.findAll({
        where: {
          userEmail: {
            [Op.or]: ['all', 'guest']
          }
        },
        order: [['date', 'DESC']]
      });
    }
    return res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving notifications' });
  }
});

router.post('/notifications/read/:id', async (req, res) => {
  try {
    const notif = await Notification.findByPk(req.params.id);
    if (!notif) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    await notif.update({ read: true });
    return res.json(notif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error marking notification read' });
  }
});

router.post('/notifications/read-all', async (req, res) => {
  try {
    const { email } = req.body;
    await Notification.update(
      { read: true },
      {
        where: {
          userEmail: {
            [Op.or]: ['all', email || 'guest']
          }
        }
      }
    );
    return res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/notifications/clear-all', async (req, res) => {
  try {
    const { email } = req.body;
    await Notification.destroy({
      where: {
        userEmail: email || 'guest'
      }
    });
    return res.json({ message: 'User notifications cleared' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error clearing notifications' });
  }
});

export default router;
