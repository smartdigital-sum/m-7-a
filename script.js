// Product Data initially from Demo 2
const products = [
    { id: 1, emoji: '📱', cat: 'phones', name: 'Galaxy S25 Ultra', price: 1249, spec: '12GB RAM • 256GB' },
    { id: 2, emoji: '📱', cat: 'phones', name: 'iPhone 16 Pro', price: 1199, spec: 'A18 Pro • 256GB' },
    { id: 3, emoji: '💻', cat: 'laptops', name: 'MacBook Air M3', price: 999, spec: 'M3 Chip • 8GB RAM' },
    { id: 4, emoji: '💻', cat: 'laptops', name: 'ROG Zephyrus G14', price: 1049, spec: 'Ryzen 9 • RTX 4060' },
    { id: 5, emoji: '🎧', cat: 'audio', name: 'Sony WH-1000XM5', price: 299, spec: 'ANC • 30hr Battery' },
    { id: 6, emoji: '🎧', cat: 'audio', name: 'AirPods Pro 3', price: 249, spec: 'USB-C • ANC' },
    { id: 7, emoji: '⌚', cat: 'wearables', name: 'Apple Watch Series 10', price: 449, spec: '45mm • GPS' },
    { id: 8, emoji: '⌚', cat: 'wearables', name: 'Galaxy Watch 7', price: 299, spec: '44mm • BioActive' }
];

let cart = JSON.parse(localStorage.getItem('quickcart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    const productGrid = document.getElementById('product-grid');
    const cartBtn = document.getElementById('cart-btn');
    const closeCart = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const totalPriceDisplay = document.getElementById('total-price');
    const themeToggle = document.getElementById('theme-toggle');
    const filterBtns = document.querySelectorAll('.tab-btn');

    // --- 1. THEME LOGIC ---
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.querySelector('.icon').innerText = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggle.querySelector('.icon').innerText = newTheme === 'dark' ? '☀️' : '🌙';
    });

    // --- 2. RENDER PRODUCTS ---
    function renderProducts(filter = 'all') {
        productGrid.innerHTML = '';
        const filtered = filter === 'all' ? products : products.filter(p => p.cat === filter);

        filtered.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-image">${p.emoji}</div>
                <h3>${p.name}</h3>
                <p class="spec">${p.spec}</p>
                <p class="price">$${p.price.toFixed(2)}</p>
                <button class="btn-sm add-to-cart" data-id="${p.id}">Add to Cart</button>
            `;
            productGrid.appendChild(card);
        });

        // Add event listeners to new buttons
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                addToCart(id);
                
                // Animation feedback
                e.target.classList.add('active');
                e.target.innerText = 'Added! ✓';
                setTimeout(() => {
                    e.target.classList.remove('active');
                    e.target.innerText = 'Add to Cart';
                }, 1000);
            });
        });
    }

    // --- 3. CART LOGIC ---
    function updateCartUI() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                total += item.price;
                count++;
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-img">${item.emoji}</div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>$${item.price.toFixed(2)}</p>
                    </div>
                    <button class="cart-item-remove" data-index="${index}">&times;</button>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        cartCount.innerText = count;
        totalPriceDisplay.innerText = `$${total.toFixed(2)}`;
        localStorage.setItem('quickcart', JSON.stringify(cart));

        // Remove listeners
        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    function addToCart(id) {
        const product = products.find(p => p.id === id);
        if (product) {
            cart.push({...product});
            updateCartUI();
        }
    }

    // --- 4. EVENTS ---
    cartBtn.addEventListener('click', () => {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('show');
    });

    [closeCart, cartOverlay].forEach(el => {
        el.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
            cartOverlay.classList.remove('show');
        });
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderProducts(e.target.dataset.filter);
        });
    });

    // --- 5. CONTACT FORM ---
    const contactForm = document.getElementById('main-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value;
            
            // Simple visual feedback
            const submitBtn = contactForm.querySelector('button');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Sending...';
            submitBtn.disabled = true;

            setTimeout(() => {
                showToast(`Thank you, ${name}! We've received your message.`);
                contactForm.reset();
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }, 1000);
        });
    }

    // --- 6. TOAST SYSTEM ---
    function showToast(message) {
        // Create toast if it doesn't exist
        let toast = document.getElementById('quick-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'quick-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                background: var(--dark-color);
                color: white;
                padding: 12px 25px;
                border-radius: 30px;
                z-index: 3000;
                box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                font-weight: 500;
                pointer-events: none;
            `;
            document.body.appendChild(toast);
        }

        toast.innerText = message;
        toast.style.transform = 'translateX(-50%) translateY(0)';
        
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(100px)';
        }, 3000);
    }

    // Initial load
    renderProducts();
    updateCartUI();
});
