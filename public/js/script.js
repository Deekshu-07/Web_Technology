const API_URL_FOOD = 'http://localhost:5000/api/food';
const API_URL_ORDERS = 'http://localhost:5000/api/orders';

let cart = [];
let foodItems = []; // Stores all fetched food items

document.addEventListener('DOMContentLoaded', () => {
    // Load cart from localStorage if available
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }

    fetchFoodItems();
    updateCartDisplay(); // Update cart count and potentially show a total

    // Event listeners for category tabs
    const categoryTabs = document.getElementById('categoryTabs');
    if (categoryTabs) {
        categoryTabs.addEventListener('shown.bs.tab', function (event) {
            const category = event.target.getAttribute('data-bs-target').substring(1); // e.g., 'all', 'appetizers'
            renderFoodItems(category);
        });
    }


    // Event listener for search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (event) => {
            const searchTerm = event.target.value.toLowerCase();
            // Get the currently active tab's category to search within it
            const activeTab = document.querySelector('.nav-tabs .nav-link.active');
            const activeCategory = activeTab ? activeTab.getAttribute('data-bs-target').substring(1) : 'all';
            renderFoodItems(activeCategory, searchTerm);
        });
    }

    // Event listener for "View Cart / Checkout" button (we'll implement a simple modal)
    const cartButton = document.getElementById('cart-button');
    if (cartButton) {
        cartButton.addEventListener('click', showCartModal);
    }

    // Add Checkout button listener
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
        checkoutButton.addEventListener('click', processCheckout);
    }

});

// Helper to save cart to local storage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

async function fetchFoodItems() {
    try {
        const response = await fetch(API_URL_FOOD);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        foodItems = await response.json();
        renderFoodItems('all'); // Render all items initially
    } catch (error) {
        console.error('Error fetching food items:', error);
        // Display an error message to the user
        const allContainer = document.getElementById('all');
        if (allContainer) {
             allContainer.innerHTML = `<p class="alert alert-danger">Failed to load menu items. Please ensure the backend is running and try again later.</p>`;
        }
    }
}

function renderFoodItems(category = 'all', searchTerm = '') {
    let itemsToRender = foodItems;

    // Filter by category
    if (category !== 'all' && category !== null) {
        const capitalizedCategory = category.charAt(0).toUpperCase() + category.slice(1);
        itemsToRender = itemsToRender.filter(item => item.category === capitalizedCategory);
    }

    // Filter by search term
    if (searchTerm) {
        itemsToRender = itemsToRender.filter(item =>
            item.name.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm)
        );
    }

    // Determine which container to render to. If searching across 'all', use the main container.
    const targetContainerId = category === 'all' || searchTerm ? 'food-items-container' : `${category}-container`;
    const container = document.getElementById(targetContainerId);

    if (!container) {
        console.error(`Container with ID ${targetContainerId} not found.`);
        return;
    }

    container.innerHTML = ''; // Clear previous items

    if (itemsToRender.length === 0) {
        container.innerHTML = `<p class="col-12 text-center text-muted">No items found in this category or matching your search.</p>`;
        return;
    }

    itemsToRender.forEach(item => {
        const foodCard = `
            <div class="col">
                <div class="card h-100 shadow-sm">
                    <img src="${item.imageUrl || 'https://via.placeholder.com/150'}" class="card-img-top" alt="${item.name}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${item.name}</h5>
                        <p class="card-text text-muted flex-grow-1">${item.description}</p>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <h6 class="mb-0">$${item.price.toFixed(2)}</h6>
                            <button class="btn btn-primary btn-sm add-to-cart-btn"
                                    data-id="${item._id}"
                                    data-name="${item.name}"
                                    data-price="${item.price.toFixed(2)}">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += foodCard;
    });

    // Add event listeners to the new "Add to Cart" buttons
    document.querySelectorAll(`#${targetContainerId} .add-to-cart-btn`).forEach(button => {
        button.addEventListener('click', addToCart);
    });
}

function addToCart(event) {
    const id = event.target.dataset.id;
    const name = event.target.dataset.name;
    const price = parseFloat(event.target.dataset.price);

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }

    saveCart();
    updateCartDisplay();
    console.log('Current Cart:', cart);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartDisplay();
    showCartModal(); // Re-render modal
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartDisplay();
            showCartModal(); // Re-render modal
        }
    }
}

function updateCartDisplay() {
    const cartCountElement = document.getElementById('cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;

    const cartTotalElement = document.getElementById('cart-total'); // Assuming you have this in your modal
    if (cartTotalElement) {
        const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalElement.textContent = `$${totalAmount.toFixed(2)}`;
    }
}


// --- Cart Modal & Checkout Logic ---
function showCartModal() {
    const cartModalBody = document.getElementById('cart-modal-body');
    const cartTotalElement = document.getElementById('cart-total');
    if (!cartModalBody || !cartTotalElement) return;

    cartModalBody.innerHTML = ''; // Clear previous content
    let totalAmount = 0;

    if (cart.length === 0) {
        cartModalBody.innerHTML = '<p class="text-center">Your cart is empty.</p>';
    } else {
        cart.forEach(item => {
            totalAmount += item.price * item.quantity;
            cartModalBody.innerHTML += `
                <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                    <span>${item.name} (x${item.quantity})</span>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary me-1" onclick="updateQuantity('${item.id}', -1)">-</button>
                        <span class="fw-bold me-2">$${(item.price * item.quantity).toFixed(2)}</span>
                        <button class="btn btn-sm btn-outline-secondary me-1" onclick="updateQuantity('${item.id}', 1)">+</button>
                        <button class="btn btn-sm btn-danger" onclick="removeFromCart('${item.id}')">Remove</button>
                    </div>
                </div>
            `;
        });
    }
    cartTotalElement.textContent = `$${totalAmount.toFixed(2)}`;

    // Show the modal
    const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
    cartModal.show();
}


async function processCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty. Please add some items before checking out.');
        return;
    }

    // In a real application, you would collect shipping address, payment method etc.
    // For this example, we'll use placeholder data.
    const shippingAddress = {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zip: '90210'
    };
    const paymentMethod = 'Cash on Delivery'; // For simplicity

    const orderData = {
        cartItems: cart,
        shippingAddress,
        paymentMethod
    };

    try {
        const response = await fetch(API_URL_ORDERS, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
        }

        const order = await response.json();
        alert(`Order placed successfully! Order ID: ${order._id}. Total: $${order.totalAmount.toFixed(