const FoodItem = require('../models/FoodItem');

// @desc    Get all food items
// @route   GET /api/food
// @access  Public
exports.getFoodItems = async (req, res) => {
  try {
    const foodItems = await FoodItem.find();
    res.json(foodItems);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Add a new food item (Admin only)
// @route   POST /api/food
// @access  Private (Admin)
exports.addFoodItem = async (req, res) => {
  const { name, description, price, category, imageUrl } = req.body;

  try {
    const newFoodItem = new FoodItem({
      name,
      description,
      price,
      category,
      imageUrl
    });

    const foodItem = await newFoodItem.save();
    res.status(201).json(foodItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// More functions for updating, deleting food items etc.