const mongoose = require('mongoose');
const dotenv = require('dotenv');
const FoodItem = require('../models/FoodItem'); // Adjust path as needed
const connectDB = require('../config/db'); // Adjust path as needed

dotenv.config({ path: '../.env' }); // Load .env file from parent directory
connectDB(); // Connect to DB

const foodItems = [
  {
    name: "Classic Cheeseburger",
    description: "Juicy beef patty, cheddar, lettuce, tomato, sauce.",
    price: 12.99,
    category: "Main Courses",
    imageUrl: "https://i.imgur.com/example-burger.jpg" // Replace with actual hosted URL
  },
  {
    name: "Spicy Miso Ramen",
    description: "Pork broth, chashu, soft egg, green onion.",
    price: 15.50,
    category: "Main Courses",
    imageUrl: "https://i.imgur.com/example-ramen.jpg" // Replace with actual hosted URL
  },
  {
    name: "Decadent Chocolate Lava Cake",
    description: "Warm rich choene with vanilla ice rours.",
    price: 8.99,
    category: "Desserts",
    imageUrl: "https://i.imgur.com/example-chocolate-cake.jpg" // Replace with actual hosted URL
  },
  {
    name: "Spicy Beef Noodles",
    description: "Tender beef slices, udon noodles, spicy broth, boiled egg.",
    price: 16.99,
    category: "Main Courses",
    imageUrl: "https://i.imgur.com/spicy-beef-noodles.jpg" // Use the URL for the generated image
  },
  {
    name: "Creamy Chicken Pasta",
    description: "Fettuccine pasta with grilled chicken in a rich alfredo sauce.",
    price: 14.75,
    category: "Main Courses",
    imageUrl: "https://i.imgur.com/creamy-chicken-pasta.jpg" // Use the URL for the generated image
  },
  {
    name: "Fresh Garden Salad",
    description: "Mixed greens, cherry tomatoes, cucumber, bell peppers, vinaigrette.",
    price: 9.50,
    category: "Appetizers",
    imageUrl: "https://i.imgur.com/fresh-garden-salad.jpg" // Use the URL for the generated image
  },
  {
    name: "Chocolate Lava Cake w/ Ice Cream",
    description: "Warm chocolate cake with a gooey center, served with vanilla ice cream.",
    price: 10.00,
    category: "Desserts",
    imageUrl: "https://i.imgur.com/lava-cake-ice-cream.jpg" // Use the URL for the generated image
  },
  {
    name: "Refreshing Lemonade",
    description: "Classic homemade lemonade, perfect for a sunny day.",
    price: 4.00,
    category: "Drinks",
    imageUrl: "https://i.imgur.com/refreshing-lemonade.jpg" // Use the URL for the generated image
  },
  {
    name: "Crispy Spring Rolls",
    description: "Vegetable spring rolls, served with sweet chili dipping sauce.",
    price: 7.00,
    category: "Appetizers",
    imageUrl: "https://i.imgur.com/crispy-spring-rolls.jpg" // Example, replace with your image
  },
  {
    name: "Grilled Salmon with Asparagus",
    description: "Perfectly grilled salmon fillet with seasoned asparagus."