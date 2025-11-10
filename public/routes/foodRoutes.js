const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

// Get all food items
router.get('/', foodController.getFoodItems);

// Add a new food item (requires authentication/authorization in a real app)
router.post('/', foodController.addFoodItem);

module.exports = router;