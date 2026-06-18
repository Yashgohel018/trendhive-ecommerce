// src/context/ShopContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const ShopContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ShopProvider = ({ children }) => {
  const [productsList, setProductsList] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [tempRegData, setTempRegData] = useState(null);
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('trendhive_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('trendhive_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('trendhive_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const saved = localStorage.getItem('trendhive_recently_viewed');
    return saved ? JSON.parse(saved) : [];
  });

  // Save transient client-only data to localStorage when changed
  useEffect(() => {
    localStorage.setItem('trendhive_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('trendhive_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('trendhive_recently_viewed', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  // Load backend catalog, coupons, reviews and active banners on app start
  const loadCatalogData = async () => {
    try {
      const pRes = await fetch(`${API_URL}/products`);
      if (pRes.ok) {
        const pData = await pRes.json();
        setProductsList(pData);
      }

      const cRes = await fetch(`${API_URL}/coupons`);
      if (cRes.ok) {
        const cData = await cRes.json();
        setCoupons(cData);
      }

      const rRes = await fetch(`${API_URL}/reviews`);
      if (rRes.ok) {
        const rData = await rRes.json();
        setReviews(rData);
      }

      const aRes = await fetch(`${API_URL}/announcements`);
      if (aRes.ok) {
        const aData = await aRes.json();
        setAnnouncements(aData);
      }

      const uRes = await fetch(`${API_URL}/users`);
      if (uRes.ok) {
        const uData = await uRes.json();
        setAllUsers(uData);
      }
    } catch (err) {
      console.error('[ShopContext] Error loading initial server data:', err);
    }
  };

  const loadAdminOrders = async () => {
    try {
      const oRes = await fetch(`${API_URL}/orders`);
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData);
      }
    } catch (err) {
      console.error('[ShopContext] Error loading all admin orders:', err);
    }
  };

  useEffect(() => {
    loadCatalogData();
  }, []);

  // Sync orders and notifications when currentUser changes
  const syncUserSessionData = async () => {
    if (!currentUser) {
      setOrders([]);
      // Load guest notifications
      try {
        const nRes = await fetch(`${API_URL}/notifications`);
        if (nRes.ok) {
          const nData = await nRes.json();
          setNotifications(nData);
        }
      } catch (err) {
        console.error(err);
      }
      return;
    }

    try {
      // Sync profile details (loyalty points, history) to ensure frontend has latest data
      const pRes = await fetch(`${API_URL}/notifications?email=${currentUser.email}`);
      if (pRes.ok) {
        const nData = await pRes.json();
        setNotifications(nData);
      }

      // Fetch user specific orders
      const oRes = await fetch(`${API_URL}/orders?email=${currentUser.email}`);
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData);
      }
    } catch (err) {
      console.error('[ShopContext] Error syncing user session data:', err);
    }
  };

  useEffect(() => {
    syncUserSessionData();
  }, [currentUser]);

  // Cart Functions
  const addToCart = (product, size, color, quantity = 1) => {
    if (!size || !color) {
      toast.error('Please select both a size and a color');
      return false;
    }

    const itemKey = `${product.id}-${size}-${color}`;
    const existingItem = cart.find((item) => item.key === itemKey);

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (newQty > 10) {
        toast.error('Maximum limit of 10 items reached for this product');
        return false;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.key === itemKey ? { ...item, quantity: newQty } : item
        )
      );
      toast.success(`Updated ${product.name} quantity in Cart`);
    } else {
      setCart((prev) => [
        ...prev,
        {
          key: itemKey,
          id: product.id,
          name: product.name,
          slug: product.slug,
          brand: product.brand,
          price: product.price,
          salePrice: product.salePrice,
          image: product.image,
          size,
          color,
          quantity,
        },
      ]);
      toast.success(`Added ${product.name} to Cart`);
    }
    return true;
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    toast.success('Item removed from cart');
  };

  const updateCartQuantity = (key, quantity) => {
    if (quantity < 1) return;
    if (quantity > 10) {
      toast.error('Maximum limit is 10 items per product');
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist Functions
  const toggleWishlist = (product) => {
    const isAlreadyIn = wishlist.some((item) => item.id === product.id);
    if (isAlreadyIn) {
      setWishlist((prev) => prev.filter((item) => item.id !== product.id));
      toast.success(`Removed ${product.name} from Wishlist`);
    } else {
      setWishlist((prev) => [...prev, product]);
      toast.success(`Added ${product.name} to Wishlist`);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  // Authentication Functions
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Login failed');
        return false;
      }
      setCurrentUser(data.user);
      localStorage.setItem('trendhive_user', JSON.stringify(data.user));
      toast.success(`Welcome back, ${data.user.fullName}!`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network connection error');
      return false;
    }
  };

  const loginWithGoogle = async (googleUser) => {
    try {
      const res = await fetch(`${API_URL}/auth/login-google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleUser),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Google Login failed');
        return false;
      }
      setCurrentUser(data.user);
      localStorage.setItem('trendhive_user', JSON.stringify(data.user));
      toast.success(`Signed in with Google! Welcome, ${data.user.fullName}!`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network connection error');
      return false;
    }
  };

  const register = async (fullName, email, phone, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Registration failed');
        return false;
      }
      setTempRegData({ fullName, email, phone, password });
      toast.success('Verification code sent to your email. Please check your inbox!');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network connection error');
      return false;
    }
  };

  const verifyRegOtp = async (otp) => {
    if (!tempRegData) {
      toast.error('Registration session expired');
      return false;
    }

    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tempRegData.email, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Verification failed');
        return false;
      }
      setCurrentUser(data.user);
      localStorage.setItem('trendhive_user', JSON.stringify(data.user));
      setTempRegData(null);
      toast.success(`Account created successfully! Welcome, ${data.user.fullName}!`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network connection error');
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('trendhive_user');
    toast.success('Signed out successfully');
  };

  const forgotPassword = async (email) => {
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Forgot password failed');
        return false;
      }
      toast((t) => (
        <div className="flex flex-col gap-1.5 py-1">
          <span className="text-xs text-dark-300 font-semibold">Simulated password reset email sent!</span>
          <a 
            href={`/reset-password?token=${data.token}&email=${encodeURIComponent(data.email)}`} 
            className="text-primary-400 hover:text-primary-300 text-xs font-bold underline select-all break-all"
            onClick={() => toast.dismiss(t.id)}
          >
            Reset Link (Click Here)
          </a>
        </div>
      ), {
        duration: 15000,
        icon: '✉️',
      });
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const resetPassword = async (email, token, newPassword) => {
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Password reset failed');
        return false;
      }
      toast.success('Password updated successfully! You can now log in.');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const updateProfile = async (details) => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, details }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Profile update failed');
        return false;
      }
      setCurrentUser(data.user);
      localStorage.setItem('trendhive_user', JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  // Address Manager Functions
  const addAddress = async (address) => {
    if (!currentUser) return false;
    const newAddress = {
      ...address,
      id: `addr-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    const updatedAddresses = [...(currentUser.addresses || [])];
    if (newAddress.isDefault) {
      updatedAddresses.forEach(a => a.isDefault = false);
    } else if (updatedAddresses.length === 0) {
      newAddress.isDefault = true;
    }
    updatedAddresses.push(newAddress);
    
    const success = await updateProfile({ addresses: updatedAddresses });
    if (success) {
      toast.success('Address added successfully!');
    }
    return success;
  };

  const updateAddress = async (addressId, updatedAddress) => {
    if (!currentUser) return false;
    const updatedAddresses = (currentUser.addresses || []).map(a => {
      if (a.id === addressId) {
        return { ...a, ...updatedAddress, id: addressId };
      }
      if (updatedAddress.isDefault) {
        return { ...a, isDefault: false };
      }
      return a;
    });

    const success = await updateProfile({ addresses: updatedAddresses });
    if (success) {
      toast.success('Address updated successfully!');
    }
    return success;
  };

  const deleteAddress = async (addressId) => {
    if (!currentUser) return false;
    let updatedAddresses = (currentUser.addresses || []).filter(a => a.id !== addressId);
    if (currentUser.addresses?.find(a => a.id === addressId)?.isDefault && updatedAddresses.length > 0) {
      updatedAddresses[0].isDefault = true;
    }

    const success = await updateProfile({ addresses: updatedAddresses });
    if (success) {
      toast.success('Address deleted successfully!');
    }
    return success;
  };

  // Loyalty Points Functions
  const earnPoints = async (points, reason) => {
    if (!currentUser) return;
    const currentPoints = currentUser.loyaltyPoints || 0;
    const newPoints = currentPoints + points;

    const newLog = {
      id: `log-${Math.floor(100000 + Math.random() * 900000)}`,
      points,
      type: 'earned',
      reason,
      date: new Date().toISOString(),
    };

    const updatedHistory = [newLog, ...(currentUser.pointsHistory || [])];
    await updateProfile({
      loyaltyPoints: newPoints,
      pointsHistory: updatedHistory,
    });
  };

  const redeemPointsAction = async (pointsToRedeem) => {
    if (!currentUser) return 0;
    const currentPoints = currentUser.loyaltyPoints || 0;
    if (pointsToRedeem > currentPoints) {
      toast.error('Insufficient points balance');
      return 0;
    }

    const newPoints = currentPoints - pointsToRedeem;
    const discount = pointsToRedeem * 0.10;

    const newLog = {
      id: `log-${Math.floor(100000 + Math.random() * 900000)}`,
      points: pointsToRedeem,
      type: 'redeemed',
      reason: `Redeemed points for checkout discount`,
      date: new Date().toISOString(),
    };

    const updatedHistory = [newLog, ...(currentUser.pointsHistory || [])];
    const success = await updateProfile({
      loyaltyPoints: newPoints,
      pointsHistory: updatedHistory,
    });

    if (success) {
      return discount;
    }
    return 0;
  };

  const buyScratchCard = async () => {
    if (!currentUser) return false;
    const currentPoints = currentUser.loyaltyPoints || 0;
    if (currentPoints < 150) {
      toast.error('Insufficient points balance. You need 150 points to buy a Scratch Card.');
      return false;
    }

    const newPoints = currentPoints - 150;
    const newLog = {
      id: `log-${Math.floor(100000 + Math.random() * 900000)}`,
      points: 150,
      type: 'redeemed',
      reason: 'Purchased Loyalty Scratch Card',
      date: new Date().toISOString(),
    };

    const updatedHistory = [newLog, ...(currentUser.pointsHistory || [])];
    const success = await updateProfile({
      loyaltyPoints: newPoints,
      pointsHistory: updatedHistory,
    });

    if (success) {
      toast.success('Scratch Card purchased! Scratch to unlock code.');
      return true;
    }
    return false;
  };

  // Order Functions
  const placeOrder = async (address, delivery, payment, total, orderItems) => {
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          delivery,
          payment,
          total,
          items: orderItems || [...cart],
          couponCode: appliedCoupon || null,
          userEmail: currentUser?.email || 'guest',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Checkout failed');
        return null;
      }
      
      clearCart();
      setAppliedCoupon('');
      
      // Update local states
      setOrders((prev) => [data, ...prev]);
      
      // Refresh catalog for coupon counts
      loadCatalogData();
      
      // Sync user points profile
      if (currentUser) {
        const profRes = await fetch(`${API_URL}/auth/login-google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: currentUser.email }),
        });
        const profData = await profRes.json();
        if (profRes.ok) {
          setCurrentUser(profData.user);
          localStorage.setItem('trendhive_user', JSON.stringify(profData.user));
        }
      }

      return data.orderId;
    } catch (err) {
      console.error(err);
      toast.error('Network error during checkout');
      return null;
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_URL}/orders/cancel/${orderId}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to cancel order');
        return false;
      }
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      toast.success('Order cancelled successfully.');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const requestReturn = async (orderId, returnItems, reason, notes, type) => {
    try {
      const res = await fetch(`${API_URL}/orders/return/${orderId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnItems, reason, notes, type }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to submit return');
        return false;
      }
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      toast.success(`Return request submitted successfully for ${type === 'exchange' ? 'exchange' : 'refund'}!`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  // Admin Product CRUD
  const addProduct = async (product) => {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add product');
        return null;
      }
      setProductsList((prev) => [data, ...prev]);
      toast.success(`Product "${product.name}" added successfully!`);
      return data;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return null;
    }
  };

  const updateProduct = async (productId, updatedProduct) => {
    try {
      const res = await fetch(`${API_URL}/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update product');
        return false;
      }
      setProductsList((prev) => prev.map((p) => (Number(p.id) === Number(productId) ? data : p)));
      toast.success('Product details updated successfully!');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const deleteProduct = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/products/${productId}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete product');
        return false;
      }
      setProductsList((prev) => prev.filter((p) => Number(p.id) !== Number(productId)));
      toast.success('Product deleted from catalog.');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  // Admin Orders Status Updates
  const updateOrderStatus = async (orderId, newStatus, trackingDetails = '') => {
    try {
      const res = await fetch(`${API_URL}/orders/status/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, trackingDetails }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update order status');
        return false;
      }
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      toast.success(`Order ${orderId} updated to ${newStatus}`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  // Admin Coupons Settings
  const addCoupon = async (coupon) => {
    try {
      const res = await fetch(`${API_URL}/coupons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(coupon),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add coupon');
        return false;
      }
      setCoupons((prev) => [data, ...prev]);
      toast.success(`Coupon code "${coupon.code}" created!`);
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const toggleCoupon = async (code) => {
    try {
      const res = await fetch(`${API_URL}/coupons/toggle/${code}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to toggle coupon');
        return;
      }
      setCoupons((prev) => prev.map((c) => (c.code === code ? data : c)));
      toast.success(`Coupon status updated.`);
    } catch (err) {
      console.error(err);
      toast.error('Network error');
    }
  };

  // Reviews Functions
  const addReview = async (productId, { rating, title, body }) => {
    if (!currentUser) {
      toast.error('Please sign in to write a review');
      return false;
    }
    try {
      const res = await fetch(`${API_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          userId: currentUser.email,
          userName: currentUser.fullName,
          userAvatar: currentUser.avatar || null,
          rating,
          title,
          body
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to submit review');
        return false;
      }
      
      setReviews((prev) => [data, ...prev]);
      
      // Update rating counts in product catalog list
      loadCatalogData();
      
      toast.success('Review submitted! Thank you.');
      return true;
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      const res = await fetch(`${API_URL}/reviews/${reviewId}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete review');
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      loadCatalogData();
      toast.success('Review deleted');
    } catch (err) {
      console.error(err);
      toast.error('Network error');
    }
  };

  const markHelpful = async (reviewId) => {
    if (!currentUser) {
      toast.error('Sign in to mark reviews helpful');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/reviews/helpful/${reviewId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to mark helpful');
        return;
      }
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? data : r)));
    } catch (err) {
      console.error(err);
      toast.error('Network error');
    }
  };

  const productRating = (productId) => {
    const productReviews = reviews.filter((r) => Number(r.productId) === Number(productId));
    if (productReviews.length === 0) return { average: 0, count: 0 };
    const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    return { average: Math.round(avg * 10) / 10, count: productReviews.length };
  };

  // Notifications Functions
  const addNotification = async (notif) => {
    // Legacy support for frontend triggers - posts notification to server
    try {
      await fetch(`${API_URL}/notifications/read-all`, { // Dummy trigger or direct log
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: notif.title,
          message: notif.message,
          userEmail: notif.userEmail || 'guest',
        })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      const res = await fetch(`${API_URL}/notifications/read/${id}`, { method: 'POST' });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const res = await fetch(`${API_URL}/notifications/read-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser?.email || 'guest' }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        toast.success('All notifications marked as read.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const clearAllNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/notifications/clear-all`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser?.email || 'guest' }),
      });
      if (res.ok) {
        setNotifications([]);
        toast.success('Notifications cleared.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addToRecentlyViewed = (product) => {
    if (!product?.id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 8);
    });
  };

  const updateAnnouncement = async (id, updatedFields) => {
    try {
      const res = await fetch(`${API_URL}/announcements/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      });
      const data = await res.json();
      if (res.ok) {
        setAnnouncements((prev) => prev.map((a) => (a.id === id ? data : a)));
        toast.success('Announcement updated successfully');
        return true;
      } else {
        toast.error(data.error || 'Failed to update announcement');
        return false;
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const createAnnouncement = async (fields) => {
    try {
      const res = await fetch(`${API_URL}/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (res.ok) {
        setAnnouncements((prev) => [data, ...prev]);
        toast.success('Announcement created successfully');
        return true;
      } else {
        toast.error(data.error || 'Failed to create announcement');
        return false;
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error');
      return false;
    }
  };

  const toggleUserBan = async (email) => {
    try {
      const res = await fetch(`${API_URL}/users/${email}/toggle-ban`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setAllUsers((prev) => prev.map((u) => (u.email.toLowerCase() === email.toLowerCase() ? data : u)));
        toast.success(`User ${email} status updated successfully`);
        return true;
      } else {
        toast.error(data.error || 'Failed to toggle ban status');
        return false;
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error toggling ban status');
      return false;
    }
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = wishlist.length;
  const cartSubtotal = cart.reduce((total, item) => total + item.salePrice * item.quantity, 0);
  const cartTotalOriginal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartCount,
        wishlistCount,
        cartSubtotal,
        cartTotalOriginal,
        appliedCoupon,
        setAppliedCoupon,
        currentUser,
        login,
        loginWithGoogle,
        register,
        verifyRegOtp,
        logout,
        forgotPassword,
        resetPassword,
        generatedOtp,
        tempRegData,
        orders,
        placeOrder,
        cancelOrder,
        requestReturn,
        notifications,
        allNotifications: notifications,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        earnPoints,
        redeemPointsAction,
        buyScratchCard,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearAllNotifications,
        // Admin Catalog
        productsList,
        coupons,
        addProduct,
        updateProduct,
        deleteProduct,
        allOrders: orders,
        updateOrderStatus,
        addCoupon,
        toggleCoupon,
        loadCatalogData,
        loadAdminOrders,
        // Reviews
        reviews,
        addReview,
        deleteReview,
        markHelpful,
        productRating,
        // Recently Viewed
        recentlyViewed,
        addToRecentlyViewed,
        // Quick View
        quickViewProduct,
        setQuickViewProduct,
        // Announcements
        announcements,
        updateAnnouncement,
        createAnnouncement,
        // Admin Users
        allUsers,
        toggleUserBan,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
