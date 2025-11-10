const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const path = require('path'); // Added for serving static files
const connectDB = require('./config/db');
const foodRoutes = require('./routes/foodRoutes');
const orderRoutes = require('./routes/orderRoutes'); // Import order routes

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Define Routes
app.use('/api/food', foodRoutes);
app.use('/api/orders', orderRoutes); // Use order routes

// Serve static frontend assets from the 'public' folder
// In a production setup, you'd typically have your frontend built and served from here.
// For development, you can open public/index.html directly in browser.
app.use(express.static(path.join(__dirname, 'public')));

// For any other route, serve the index.html (useful for single-page applications)
app.get('/*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'public', 'index.html'));
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));