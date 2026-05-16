const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const ORDER_STATUSES = ['pending', 'preparing', 'delivered', 'cancelled'];

const isOwnerOrAdmin = (order, user) => {
  const orderUserId = String(order.user?._id || order.user);
  return user.role === 'admin' || orderUserId === String(user._id);
};

const buildOrderItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  const validIds = items
    .map((item) => item.productId || item.product || item.id)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const products = await Product.find({ _id: { $in: validIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  return items.map((item) => {
    const rawId = item.productId || item.product || item.id;
    const product = productMap.get(String(rawId));
    const quantity = Number(item.quantity);
    const price = Number(product?.price ?? item.price);
    const name = product?.name || item.name;
    const image = product?.image || item.image || '';

    if (!name || Number.isNaN(price) || price < 0 || !quantity || quantity < 1) {
      throw new Error('Every order item must include a valid product, price, and quantity');
    }

    return {
      productId: mongoose.Types.ObjectId.isValid(rawId) ? rawId : null,
      name,
      price,
      image,
      quantity,
      total: price * quantity
    };
  });
};

const createOrder = async (req, res, next) => {
  try {
    const items = await buildOrderItems(req.body.items);
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = Math.round(subtotal * 0.14);
    const totalPrice = subtotal + tax;

    const order = await Order.create({
      user: req.user._id,
      customerName: req.body.customerName || req.body.customer || req.user.name,
      address: req.body.address || req.user.address || '',
      items,
      subtotal,
      tax,
      totalPrice,
      status: 'pending'
    });

    const populatedOrder = await Order.findById(order._id).populate('user', 'name email phone');

    res.status(201).json({
      message: 'Order placed successfully',
      order: populatedOrder
    });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(400);
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (!isOwnerOrAdmin(order, req.user)) {
      res.status(403);
      throw new Error('You cannot view this order');
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json({ message: 'Order status updated', order });
  } catch (error) {
    next(error);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};
