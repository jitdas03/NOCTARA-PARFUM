// DOM Elements
const header = document.querySelector('header');
const cartIcon = document.getElementById('cart-icon');
const cartDrawer = document.getElementById('cart-drawer');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElements = document.querySelectorAll('.cart-count');
const fabBtn = document.getElementById('fab-btn');
const chatWindow = document.getElementById('chat-window');
const closeChatBtn = document.getElementById('close-chat');

// State
let cart = JSON.parse(localStorage.getItem('noctara_cart')) || [];

// Header Scroll Effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Scroll Reveal Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in-section').forEach(section => {
    observer.observe(section);
});

// Cart Drawer Toggles
if (cartIcon && cartDrawer && closeCartBtn) {
    cartIcon.addEventListener('click', () => {
        cartDrawer.classList.add('open');
        renderCart();
    });

    closeCartBtn.addEventListener('click', () => {
        cartDrawer.classList.remove('open');
    });
}

// Chat FAB Toggles
if (fabBtn && chatWindow && closeChatBtn) {
    fabBtn.addEventListener('click', () => {
        chatWindow.classList.toggle('open');
    });

    closeChatBtn.addEventListener('click', () => {
        chatWindow.classList.remove('open');
    });
}

// Cart Functionality
function saveCart() {
    localStorage.setItem('noctara_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);
}

function addToCart(product) {
    const productId = product.id || product.ID;
    const existingItem = cart.find(item => item.id == productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ 
            id: productId,
            name: product.Name || product.name,
            price: product.Price || product.price,
            image: product.ImageURL || product.image || 'assets/images/bottle.png',
            quantity: 1 
        });
    }
    saveCart();
    
    // Open drawer to show feedback
    if (cartDrawer) {
        renderCart();
        cartDrawer.classList.add('open');
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id != id);
    saveCart();
    renderCart();
}

function updateCartItemQty(id, change) {
    const itemIndex = cart.findIndex(item => item.id == id);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        saveCart();
        renderCart();
    }
}

function renderCart() {
    if (!cartItemsContainer || !cartTotalElement) return;

    // Fix broken cart from previous bugs
    if (cart.length > 0 && cart.some(item => !item.name || isNaN(item.price))) {
        cart = [];
        saveCart();
    }

    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your collection is empty.</p>';
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
            itemElement.style.paddingBottom = '15px';
            itemElement.style.marginBottom = '15px';
            
            const decreaseIcon = item.quantity > 1 
                ? '-' 
                : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';

            itemElement.innerHTML = `
                <div class="cart-item-info" style="display: flex; width: 100%; gap: 15px; align-items: center;">
                    <img src="${item.image || 'assets/images/bottle.png'}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">
                    <div style="display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <h4 style="margin: 0; font-family: var(--font-heading); color: var(--ivory-white);">${item.name}</h4>
                            <div class="cart-item-price" style="font-family: var(--font-heading); color: var(--champagne-gold);">₹${itemTotal.toFixed(2)}</div>
                        </div>
                        <div style="display: flex; align-items: center; justify-content: space-between;">
                            <div class="cart-qty-pill" style="display: inline-flex; align-items: center; border: 1px solid var(--champagne-gold); border-radius: 20px; padding: 2px 10px; gap: 15px;">
                                <button onclick="updateCartItemQty('${item.id}', -1)" style="background: none; border: none; color: var(--champagne-gold); cursor: pointer; display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; font-size: 1.2rem; padding: 0;">${decreaseIcon}</button>
                                <span style="font-weight: bold; font-size: 1rem; color: var(--ivory-white); width: 20px; text-align: center;">${item.quantity}</span>
                                <button onclick="updateCartItemQty('${item.id}', 1)" style="background: none; border: none; color: var(--champagne-gold); cursor: pointer; display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; font-size: 1.2rem; padding: 0;">+</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemElement);
        });
    }

    cartTotalElement.textContent = `₹${total}`;
}

// Initialize Cart Count on Load
updateCartCount();

// AI Chat Integration
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendChatBtn = document.getElementById('send-chat');

if (sendChatBtn && chatInput && chatMessages) {
    sendChatBtn.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });
}

async function sendChatMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    // Add user message to UI
    appendMessage(message, 'user');
    chatInput.value = '';

    // Show typing indicator
    const typingId = appendMessage('...', 'bot');

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });

        const data = await response.json();
        
        // Remove typing indicator and add bot response
        document.getElementById(typingId).remove();
        appendMessage(data.response, 'bot');
    } catch (error) {
        console.error('Chat error:', error);
        document.getElementById(typingId).remove();
        appendMessage('I apologize, our concierge is currently unavailable.', 'bot');
    }
}

function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `msg ${sender}`;
    msgDiv.textContent = text;
    const id = 'msg-' + Date.now();
    msgDiv.id = id;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

// Image Sequence Animation for Hero Section
const heroCanvas = document.getElementById('hero-canvas');
if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    const frameCount = 80;
    const images = [];
    let imagesLoaded = 0;
    
    // Set canvas dimensions based on typical 16:9 1080p
    heroCanvas.width = 1920;
    heroCanvas.height = 1080;
    
    // Preload images
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        const frameNum = i.toString().padStart(3, '0');
        img.src = `images/heroanimation/Perfume_bottle_with_golden_light_202605040305_${frameNum}.jpg`;
        
        img.onload = () => {
            imagesLoaded++;
            // Draw first frame immediately when it loads
            if (i === 0) {
                ctx.drawImage(img, 0, 0, heroCanvas.width, heroCanvas.height);
            }
            // Start animation when all images are loaded
            if (imagesLoaded === frameCount) {
                requestAnimationFrame(animateHero);
            }
        };
        images.push(img);
    }
    
    let currentFrame = 0;
    let fps = 15; // Slowed down for a more luxurious, cinematic feel
    let now;
    let then = Date.now();
    let interval = 1000 / fps;
    let delta;
    
    function animateHero() {
        requestAnimationFrame(animateHero);
        
        now = Date.now();
        delta = now - then;
        
        if (delta > interval) {
            then = now - (delta % interval);
            
            // Draw current frame
            if (images[currentFrame]) {
                ctx.drawImage(images[currentFrame], 0, 0, heroCanvas.width, heroCanvas.height);
            }
            
            currentFrame = (currentFrame + 1) % frameCount;
        }
    }
}
