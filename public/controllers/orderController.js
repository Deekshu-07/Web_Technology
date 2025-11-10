const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem'); // Needed to verify item existence/price

// @desc    Create a new order
// @route   POST /api/orders
// @access  Public (or Private if customer login is required)
exports.createOrder = async (req, res) => {
  const { cartItems, shippingAddress, paymentMethod /*, customerId */ } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ msg: 'No items in cart' });
  }

  try {
    let totalAmount = 0;
    const orderItems = [];

    // Validate cart items and calculate total amount
    for (let item of cartItems) {
      const food = await FoodItem.findById(item.id);
      if (!food || !food.available) {
        return res.status(404).json({ msg: `Food item not found or unavailable: ${item.name}` });
      }
      if (food.price !== item.price) { // Prevent client-side price manipulation
        return res.status(400).json({ msg: `Price mismatch for ${item.name}` });
      }

      orderItems.push({
        foodItem: food._id,
        name: food.name,
        quantity: item.quantity,
        price: food.price
      });
      totalAmount += food.price * item.quantity;
    }

    const newOrder = new Order({
      // customer: customerId, // Uncomment when customer model is integrated
      items: orderItems,
      totalAmount: totalAmount,
      shippingAddress: shippingAddress,
      paymentMethod: paymentMethod
    });

    const order = await newOrder.save();
    res.status(201).json(order);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private (Admin)
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('items.foodItem', 'name price category').sort({ orderDate: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get single order by ID (Customer or Admin)
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.foodItem', 'name price category');
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }
    // In a real app, check if order belongs to the requesting customer if not admin
    res.json(order);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Order not found' });
    }
    res.status(500).send('Server Error');
  }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private (Admin)
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  try {
    let order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Order not found' });
    }
    res.status(500).send('Server Error');
  }
};