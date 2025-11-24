// ===================================
// CART SYSTEM - COMPLETE
// ===================================

let cart = [];
let cartCount = 0;

// Load cart from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();
    updateCartUI();
    initializeCartSystem();
});

function initializeCartSystem() {
    // Add to cart buttons
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            addToCart(this);
        });
    });

    // Cart button click
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openCartModal();
        });
    }
}

function addToCart(button) {
    const itemCard = button.closest('.pizza-card, .menu-item');
    
    // Get item details
    const itemName = itemCard.querySelector('h3').textContent;
    const itemDescription = itemCard.querySelector('p:not(.item-subtitle)').textContent;
    const itemImage = itemCard.querySelector('img').src;
    
    // Get selected size and price
    let itemSize = 'Mediana';
    let itemPrice = 35;
    
    const activeSize = itemCard.querySelector('.size-btn.active');
    if (activeSize) {
        const sizeText = activeSize.textContent;
        itemSize = sizeText.split(' - ')[0];
        itemPrice = parseFloat(sizeText.split('S/ ')[1]);
    } else {
        // If no size buttons, get price from .price or .item-price
        const priceElement = itemCard.querySelector('.price, .item-price');
        if (priceElement) {
            itemPrice = parseFloat(priceElement.textContent.replace('S/', '').replace(',', '').trim());
        }
    }
    
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(item => 
        item.name === itemName && item.size === itemSize
    );
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity++;
    } else {
        cart.push({
            id: Date.now(),
            name: itemName,
            description: itemDescription,
            image: itemImage,
            size: itemSize,
            price: itemPrice,
            quantity: 1
        });
    }
    
    cartCount++;
    updateCartUI();
    saveCartToStorage();
    showAddedToCartAnimation(button);
}

function showAddedToCartAnimation(button) {
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> ¡Agregado!';
    button.style.background = '#28a745';
    
    // Create floating animation
    const rect = button.getBoundingClientRect();
    const floatingItem = document.createElement('div');
    floatingItem.innerHTML = '🍕';
    floatingItem.style.cssText = `
        position: fixed;
        left: ${rect.left}px;
        top: ${rect.top}px;
        font-size: 2rem;
        pointer-events: none;
        z-index: 9999;
        animation: floatToCart 1s ease-out forwards;
    `;
    document.body.appendChild(floatingItem);
    
    setTimeout(() => floatingItem.remove(), 1000);
    
    setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = '';
    }, 2000);
    
    // Cart bounce animation
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.style.animation = 'none';
        setTimeout(() => {
            cartCountElement.style.animation = 'cartBounce 0.5s ease';
        }, 10);
    }
}

function updateCartUI() {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = `(${cartCount})`;
    }
}

function saveCartToStorage() {
    const cartData = {
        items: cart,
        count: cartCount
    };
    localStorage.setItem('pizzeria_cart', JSON.stringify(cartData));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('pizzeria_cart');
    if (savedCart) {
        const cartData = JSON.parse(savedCart);
        cart = cartData.items || [];
        cartCount = cartData.count || 0;
    }
}

function openCartModal() {
    // Create or show cart modal
    let cartModal = document.getElementById('cartModal');
    
    if (!cartModal) {
        cartModal = createCartModal();
        document.body.appendChild(cartModal);
    }
    
    renderCartItems();
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function createCartModal() {
    const modal = document.createElement('div');
    modal.id = 'cartModal';
    modal.className = 'cart-modal';
    modal.innerHTML = `
        <div class="cart-modal-overlay"></div>
        <div class="cart-modal-content">
            <div class="cart-modal-header">
                <h2><i class="fas fa-shopping-cart"></i> Mi Carrito</h2>
                <button class="cart-modal-close">&times;</button>
            </div>
            <div class="cart-modal-body" id="cartItemsList">
                <!-- Cart items will be rendered here -->
            </div>
            <div class="cart-modal-footer">
                <div class="cart-total">
                    <span>Total:</span>
                    <span class="cart-total-price">S/ 0.00</span>
                </div>
                <button class="btn btn-primary btn-checkout" onclick="proceedToCheckout()">
                    <i class="fas fa-credit-card"></i> Proceder al Pago
                </button>
            </div>
        </div>
    `;
    
    // Close modal events
    modal.querySelector('.cart-modal-close').addEventListener('click', closeCartModal);
    modal.querySelector('.cart-modal-overlay').addEventListener('click', closeCartModal);
    
    return modal;
}

function renderCartItems() {
    const cartItemsList = document.getElementById('cartItemsList');
    const cartTotalPrice = document.querySelector('.cart-total-price');
    
    if (cart.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Tu carrito está vacío</p>
                <a href="menu.html" class="btn btn-secondary">Ver Menú</a>
            </div>
        `;
        cartTotalPrice.textContent = 'S/ 0.00';
        return;
    }
    
    let total = 0;
    cartItemsList.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>${item.size}</p>
                    <span class="cart-item-price">S/ ${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total">S/ ${itemTotal.toFixed(2)}</div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
    
    cartTotalPrice.textContent = `S/ ${total.toFixed(2)}`;
}

function updateQuantity(itemId, change) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        
        cartCount += change;
        if (cartCount < 0) cartCount = 0;
        
        updateCartUI();
        saveCartToStorage();
        renderCartItems();
    }
}

function removeFromCart(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex > -1) {
        cartCount -= cart[itemIndex].quantity;
        cart.splice(itemIndex, 1);
        
        updateCartUI();
        saveCartToStorage();
        renderCartItems();
    }
}

function closeCartModal() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    
    closeCartModal();
    openCheckoutModal();
}

function openCheckoutModal() {
    let checkoutModal = document.getElementById('checkoutModal');
    
    if (!checkoutModal) {
        checkoutModal = createCheckoutModal();
        document.body.appendChild(checkoutModal);
    }
    
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function createCheckoutModal() {
    const modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.className = 'checkout-modal';
    modal.innerHTML = `
        <div class="checkout-modal-overlay"></div>
        <div class="checkout-modal-content">
            <div class="checkout-modal-header">
                <h2><i class="fas fa-clipboard-list"></i> Completar Pedido</h2>
                <button class="checkout-modal-close">&times;</button>
            </div>
            <div class="checkout-modal-body">
                <form id="checkoutForm">
                    <div class="form-group">
                        <label for="customerName">
                            <i class="fas fa-user"></i> Nombre Completo *
                        </label>
                        <input type="text" id="customerName" required placeholder="Ej: Juan Pérez">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerPhone">
                            <i class="fas fa-phone"></i> Teléfono / WhatsApp *
                        </label>
                        <input type="tel" id="customerPhone" required placeholder="+51 999 999 999">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerAddress">
                            <i class="fas fa-map-marker-alt"></i> Dirección de Entrega *
                        </label>
                        <input type="text" id="customerAddress" required placeholder="Calle, número, distrito">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerReference">
                            <i class="fas fa-info-circle"></i> Referencia
                        </label>
                        <input type="text" id="customerReference" placeholder="Ej: Casa de 2 pisos, portón verde">
                    </div>
                    
                    <div class="form-group">
                        <label for="customerNotes">
                            <i class="fas fa-comment"></i> Notas Adicionales
                        </label>
                        <textarea id="customerNotes" rows="3" placeholder="Instrucciones especiales para tu pedido"></textarea>
                    </div>
                    
                    <div class="order-summary">
                        <h3>Resumen del Pedido</h3>
                        <div id="checkoutItemsList"></div>
                        <div class="summary-row subtotal">
                            <span>Subtotal:</span>
                            <span id="checkoutSubtotal">S/ 0.00</span>
                        </div>
                        <div class="summary-row delivery">
                            <span>Delivery:</span>
                            <span id="checkoutDelivery">S/ 5.00</span>
                        </div>
                        <div class="summary-row total">
                            <span>Total:</span>
                            <span id="checkoutTotal">S/ 0.00</span>
                        </div>
                    </div>
                    
                    <button type="submit" class="btn btn-primary btn-submit-order">
                        <i class="fab fa-whatsapp"></i> Enviar Pedido por WhatsApp
                    </button>
                </form>
            </div>
        </div>
    `;
    
    // Close modal events
    modal.querySelector('.checkout-modal-close').addEventListener('click', closeCheckoutModal);
    modal.querySelector('.checkout-modal-overlay').addEventListener('click', closeCheckoutModal);
    
    // Form submit
    modal.querySelector('#checkoutForm').addEventListener('submit', handleCheckoutSubmit);
    
    // Render order summary
    renderCheckoutSummary();
    
    return modal;
}

function renderCheckoutSummary() {
    const itemsList = document.getElementById('checkoutItemsList');
    const subtotalElement = document.getElementById('checkoutSubtotal');
    const deliveryElement = document.getElementById('checkoutDelivery');
    const totalElement = document.getElementById('checkoutTotal');
    
    let subtotal = 0;
    
    itemsList.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        return `
            <div class="checkout-item">
                <span>${item.quantity}x ${item.name} (${item.size})</span>
                <span>S/ ${itemTotal.toFixed(2)}</span>
            </div>
        `;
    }).join('');
    
    const delivery = 5.00;
    const total = subtotal + delivery;
    
    subtotalElement.textContent = `S/ ${subtotal.toFixed(2)}`;
    deliveryElement.textContent = `S/ ${delivery.toFixed(2)}`;
    totalElement.textContent = `S/ ${total.toFixed(2)}`;
}

function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;
    const customerReference = document.getElementById('customerReference').value;
    const customerNotes = document.getElementById('customerNotes').value;
    
    // Build WhatsApp message
    let message = `🍕 *NUEVO PEDIDO - EL PALADAR DEL INKA* 🍕\n\n`;
    message += `👤 *Cliente:* ${customerName}\n`;
    message += `📱 *Teléfono:* ${customerPhone}\n`;
    message += `📍 *Dirección:* ${customerAddress}\n`;
    
    if (customerReference) {
        message += `🏠 *Referencia:* ${customerReference}\n`;
    }
    
    message += `\n*DETALLE DEL PEDIDO:*\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    
    let subtotal = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        message += `• ${item.quantity}x ${item.name}\n`;
        message += `  Tamaño: ${item.size}\n`;
        message += `  S/ ${itemTotal.toFixed(2)}\n\n`;
    });
    
    const delivery = 5.00;
    const total = subtotal + delivery;
    
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    message += `*Subtotal:* S/ ${subtotal.toFixed(2)}\n`;
    message += `*Delivery:* S/ ${delivery.toFixed(2)}\n`;
    message += `*TOTAL:* S/ ${total.toFixed(2)}\n`;
    
    if (customerNotes) {
        message += `\n📝 *Notas:* ${customerNotes}\n`;
    }
    
    message += `\n⏰ _En breve nos comunicaremos para confirmar su pedido. ¡Gracias por su preferencia!_`;
    
    // Save order to localStorage
    saveOrder({
        id: Date.now(),
        date: new Date().toISOString(),
        customer: {
            name: customerName,
            phone: customerPhone,
            address: customerAddress,
            reference: customerReference,
            notes: customerNotes
        },
        items: cart,
        subtotal: subtotal,
        delivery: delivery,
        total: total,
        status: 'pending'
    });
    
    // Open WhatsApp
    const whatsappNumber = '51984123456'; // Change this to your business number
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappURL, '_blank');
    
    // Clear cart
    cart = [];
    cartCount = 0;
    updateCartUI();
    saveCartToStorage();
    
    // Close modals
    closeCheckoutModal();
    
    // Show success message
    showSuccessMessage();
}

function saveOrder(order) {
    let orders = JSON.parse(localStorage.getItem('pizzeria_orders') || '[]');
    orders.push(order);
    localStorage.setItem('pizzeria_orders', JSON.stringify(orders));
}

function closeCheckoutModal() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function showSuccessMessage() {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div class="success-content">
            <i class="fas fa-check-circle"></i>
            <h3>¡Pedido Enviado!</h3>
            <p>Tu pedido ha sido enviado por WhatsApp.</p>
            <p>Te contactaremos pronto para confirmar.</p>
            <button onclick="this.parentElement.parentElement.remove()" class="btn btn-primary">Entendido</button>
        </div>
    `;
    document.body.appendChild(successDiv);
}

// ===================================
// SIZE SELECTION
// ===================================
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('size-btn')) {
        const sizeButtons = e.target.closest('.item-sizes').querySelectorAll('.size-btn');
        sizeButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
    }
});

// ===================================
// MOBILE MENU TOGGLE
// ===================================
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
        
        const spans = mobileMenuToggle.querySelectorAll('span');
        if (mobileMenuToggle.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translateY(10px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translateY(-10px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });
}

// ===================================
// SMOOTH SCROLLING
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            navMenu.classList.remove('active');
        }
    });
});

// ===================================
// NAVBAR SCROLL EFFECT
// ===================================
let lastScroll = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
        header.style.boxShadow = '0 5px 30px rgba(0,0,0,0.3)';
    } else {
        header.style.boxShadow = '0 4px 20px var(--shadow)';
    }
    
    lastScroll = currentScroll;
});

// ===================================
// ANIMATIONS
// ===================================
const style = document.createElement('style');
style.textContent = `
    @keyframes floatToCart {
        0% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translateY(-500px) translateX(500px) scale(0.3);
            opacity: 0;
        }
    }
    
    @keyframes cartBounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.3); }
    }
`;
document.head.appendChild(style);

console.log('%c🍕 El Paladar del Inka - Sistema de Carrito Activo 🍕', 'color: #8B1538; font-size: 16px; font-weight: bold;');