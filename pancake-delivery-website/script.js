// Global Variables
let cart = [];
let cartTotal = 0;

// DOM Elements
const cartSidebar = document.getElementById('cart-sidebar');
const cartItems = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const checkoutModal = document.getElementById('checkout-modal');
const checkoutForm = document.getElementById('checkout-form');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Mobile menu toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
            
            // Close mobile menu
            navMenu.classList.remove('active');
        });
    });

    // Add scroll effect to navbar
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Initialize cart from localStorage
    loadCartFromStorage();
    updateCartDisplay();
}

// Cart Functions
function addToCart(pancakeType, price) {
    const existingItem = cart.find(item => item.type === pancakeType);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        const pancakeNames = {
            'classic': 'Classic Pancakes',
            'chocolate': 'Chocolate Delight',
            'berry': 'Berry Burst',
            'savory': 'Savory Special',
            'nutella': 'Nutella Dream',
            'protein': 'Protein Power'
        };
        
        cart.push({
            type: pancakeType,
            name: pancakeNames[pancakeType],
            price: price,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    saveCartToStorage();
    showAddToCartAnimation();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    saveCartToStorage();
}

function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        updateCartDisplay();
        saveCartToStorage();
    }
}

function updateCartDisplay() {
    // Update cart items
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Your cart is empty</p>';
    } else {
        cart.forEach((item, index) => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} each</p>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                    <button class="remove-item" onclick="removeFromCart(${index})">Remove</button>
                </div>
            `;
            cartItems.appendChild(cartItem);
        });
    }
    
    // Update cart total
    cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    cartTotalElement.textContent = cartTotal.toFixed(2);
    
    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function toggleCart() {
    cartSidebar.classList.toggle('open');
}

function scrollToMenu() {
    const menuSection = document.getElementById('menu');
    menuSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Checkout Functions
function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    cartSidebar.classList.remove('open');
    checkoutModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCheckout() {
    checkoutModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function processPayment() {
    // Get form data
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        payment: document.getElementById('payment').value,
        deliveryTime: document.getElementById('delivery-time').value
    };
    
    // Validate form
    if (!validateForm(formData)) {
        return;
    }
    
    // Show loading state
    const confirmBtn = document.querySelector('.confirm-btn');
    const originalText = confirmBtn.textContent;
    confirmBtn.innerHTML = '<span class="loading"></span> Processing...';
    confirmBtn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        // Simulate successful payment
        const orderData = {
            ...formData,
            items: cart,
            total: cartTotal,
            orderId: generateOrderId(),
            timestamp: new Date().toISOString()
        };
        
        // Save order to localStorage (in real app, this would go to server)
        saveOrderToStorage(orderData);
        
        // Clear cart
        cart = [];
        updateCartDisplay();
        saveCartToStorage();
        
        // Close modal
        closeCheckout();
        
        // Show success message
        showSuccessMessage(orderData);
        
        // Reset button
        confirmBtn.textContent = originalText;
        confirmBtn.disabled = false;
        
    }, 2000);
}

function validateForm(data) {
    const requiredFields = ['name', 'email', 'phone', 'address', 'payment', 'deliveryTime'];
    
    for (let field of requiredFields) {
        if (!data[field]) {
            alert(`Please fill in the ${field} field`);
            return false;
        }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        alert('Please enter a valid email address');
        return false;
    }
    
    // Phone validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(data.phone.replace(/\s/g, ''))) {
        alert('Please enter a valid phone number');
        return false;
    }
    
    return true;
}

function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

function showSuccessMessage(orderData) {
    const successModal = document.createElement('div');
    successModal.className = 'modal';
    successModal.style.display = 'block';
    successModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Order Confirmed! 🎉</h2>
            </div>
            <div class="modal-body">
                <div class="success-message">
                    <h3>Thank you for your order!</h3>
                    <p><strong>Order ID:</strong> ${orderData.orderId}</p>
                    <p><strong>Total:</strong> $${orderData.total.toFixed(2)}</p>
                    <p><strong>Delivery Time:</strong> ${orderData.deliveryTime} minutes</p>
                    <p>Your delicious pancakes will be delivered to:</p>
                    <p><strong>${orderData.address}</strong></p>
                    <p>We'll send you updates via email and SMS.</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="confirm-btn" onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(successModal);
    document.body.style.overflow = 'hidden';
}

// Animation Functions
function showAddToCartAnimation() {
    // Create floating animation element
    const animation = document.createElement('div');
    animation.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #ff6b35;
        color: white;
        padding: 1rem 2rem;
        border-radius: 25px;
        font-weight: bold;
        z-index: 10000;
        animation: fadeInOut 2s ease-in-out;
        pointer-events: none;
    `;
    animation.textContent = 'Added to Cart!';
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInOut {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
            50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
            100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(animation);
    
    setTimeout(() => {
        animation.remove();
        style.remove();
    }, 2000);
}

// Local Storage Functions
function saveCartToStorage() {
    localStorage.setItem('pancakeCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('pancakeCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveOrderToStorage(orderData) {
    const orders = JSON.parse(localStorage.getItem('pancakeOrders') || '[]');
    orders.push(orderData);
    localStorage.setItem('pancakeOrders', JSON.stringify(orders));
}

// Menu Item Hover Effects
document.addEventListener('DOMContentLoaded', function() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            const pancakePreview = this.querySelector('.pancake-preview');
            if (pancakePreview) {
                pancakePreview.style.animation = 'spin 1s linear infinite';
            }
        });
        
        item.addEventListener('mouseleave', function() {
            const pancakePreview = this.querySelector('.pancake-preview');
            if (pancakePreview) {
                pancakePreview.style.animation = 'spin 4s linear infinite';
            }
        });
    });
});

// Close modals when clicking outside
window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Keyboard navigation
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        // Close cart sidebar
        cartSidebar.classList.remove('open');
        
        // Close modals
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
        
        document.body.style.overflow = 'auto';
    }
});

// Add to cart button animations
document.addEventListener('DOMContentLoaded', function() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
});

// Scroll animations
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

function addScrollAnimations() {
    const animatedElements = document.querySelectorAll('.menu-item, .feature, .contact-item');
    
    function checkAnimations() {
        animatedElements.forEach(el => {
            if (isElementInViewport(el) && !el.classList.contains('animated')) {
                el.classList.add('animated');
                el.style.opacity = '0';
                el.style.transform = 'translateY(30px)';
                el.style.transition = 'all 0.6s ease';
                
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, 100);
            }
        });
    }
    
    window.addEventListener('scroll', checkAnimations);
    checkAnimations(); // Check on load
}

// Initialize scroll animations
document.addEventListener('DOMContentLoaded', addScrollAnimations);

// Service Worker Registration (for PWA functionality)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}