// Product Data — INR pricing
// img: set to a local path like 'images/galaxy-s25.jpg' to show a real photo
const products = [
    { id: 1, emoji: '📱', cat: 'phones', name: 'Galaxy S25 Ultra', price: 124999, spec: '12GB RAM • 256GB • 6.8" AMOLED', img: 'https://placehold.co/200x180/1e88e5/ffffff?text=Galaxy+S25' },
    { id: 2, emoji: '📱', cat: 'phones', name: 'iPhone 16 Pro', price: 119900, spec: 'A18 Pro Chip • 256GB • Titanium', img: 'https://placehold.co/200x180/424242/ffffff?text=iPhone+16+Pro' },
    { id: 3, emoji: '💻', cat: 'laptops', name: 'MacBook Air M3', price: 99900, spec: 'M3 Chip • 8GB RAM • 256GB SSD', img: 'https://placehold.co/200x180/43a047/ffffff?text=MacBook+Air+M3' },
    { id: 4, emoji: '💻', cat: 'laptops', name: 'ROG Zephyrus G14', price: 89990, spec: 'Ryzen 9 • RTX 4060 • 16GB RAM', img: 'https://placehold.co/200x180/c62828/ffffff?text=ROG+Zephyrus' },
    { id: 5, emoji: '🎧', cat: 'audio', name: 'Sony WH-1000XM5', price: 24990, spec: 'ANC • 30hr Battery • Hi-Res Audio', img: 'https://placehold.co/200x180/6a1b9a/ffffff?text=Sony+WH-1000XM5' },
    { id: 6, emoji: '🎧', cat: 'audio', name: 'AirPods Pro 3', price: 24900, spec: 'USB-C • ANC • Spatial Audio', img: 'https://placehold.co/200x180/0277bd/ffffff?text=AirPods+Pro+3' },
    { id: 7, emoji: '⌚', cat: 'wearables', name: 'Apple Watch Series 10', price: 44900, spec: '45mm • GPS + Cellular', img: 'https://placehold.co/200x180/558b2f/ffffff?text=Apple+Watch+S10' },
    { id: 8, emoji: '⌚', cat: 'wearables', name: 'Galaxy Watch 7', price: 29999, spec: '44mm • BioActive Sensor • BT', img: 'https://placehold.co/200x180/00838f/ffffff?text=Galaxy+Watch+7' }
];

let cart = JSON.parse(localStorage.getItem('quickcart')) || [];

function formatINR(price) {
    return '₹' + price.toLocaleString('en-IN');
}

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
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const backToTop = document.getElementById('back-to-top');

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

    // --- 2. HAMBURGER MENU ---
    function openMenu() {
        navLinks.classList.add('open');
        hamburger.classList.add('open');
        mobileOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        mobileOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () => {
        navLinks.classList.contains('open') ? closeMenu() : openMenu();
    });

    mobileOverlay.addEventListener('click', closeMenu);

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // --- 3. RENDER PRODUCTS ---
    function renderProducts(filter = 'all') {
        productGrid.innerHTML = '';
        const filtered = filter === 'all' ? products : products.filter(p => p.cat === filter);

        filtered.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            const imgContent = p.img
                ? `<img src="${p.img}" alt="${p.name}" class="product-img-real" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
                : '';
            card.innerHTML = `
                <div class="product-image">
                    ${imgContent}
                    <span class="product-emoji-fallback" style="${p.img ? 'display:none' : 'display:flex'}">${p.emoji}</span>
                </div>
                <h3>${p.name}</h3>
                <p class="spec">${p.spec}</p>
                <p class="price">${formatINR(p.price)}</p>
                <button class="btn-sm add-to-cart" data-id="${p.id}">Add to Cart</button>
            `;
            productGrid.appendChild(card);
        });

        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                addToCart(id);
                e.target.classList.add('active');
                e.target.innerText = 'Added! ✓';
                setTimeout(() => {
                    e.target.classList.remove('active');
                    e.target.innerText = 'Add to Cart';
                }, 1000);
            });
        });
    }

    // --- 4. CART LOGIC ---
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
                        <p>${formatINR(item.price)}</p>
                    </div>
                    <button class="cart-item-remove" data-index="${index}">&times;</button>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        cartCount.innerText = count;
        totalPriceDisplay.innerText = formatINR(total);
        localStorage.setItem('quickcart', JSON.stringify(cart));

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

    // --- 5. CART EVENTS ---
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

    // --- 6. FILTER TABS ---
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderProducts(e.target.dataset.filter);
        });
    });

    // --- 7. CONTACT FORM ---
    const contactForm = document.getElementById('main-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value;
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

    // --- 8. BACK TO TOP ---
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('show', window.scrollY > 400);
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- 9. TOAST SYSTEM ---
    function showToast(message) {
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
