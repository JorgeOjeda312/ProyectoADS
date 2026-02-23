// Datos de la aplicación
let currentUser = null;
let users = [
    {
        id: 1,
        name: 'Usuario Demo',
        email: 'usuarioprueba@gmail.com',
        password: '123456',
        role: 'usuario'
    },
    {
        id: 2,
        name: 'Admin Demo',
        email: 'admin@hotmail.com',
        password: '123456',
        role: 'admin'
    }
];

let products = [
    { id: 1, name: 'Coca Cola 2L', category: 'bebidas', stock: 24, minStock: 20, cost: 1.80, price: 2.50 },
    { id: 2, name: 'Sprite 2L', category: 'bebidas', stock: 18, minStock: 20, cost: 1.70, price: 2.30 },
    { id: 3, name: 'Agua Dasani', category: 'bebidas', stock: 36, minStock: 15, cost: 0.50, price: 0.75 },
    { id: 4, name: 'Doritos Nacho', category: 'snacks', stock: 20, minStock: 15, cost: 1.20, price: 1.75 },
    { id: 5, name: 'Jabón Lux', category: 'higiene', stock: 15, minStock: 10, cost: 0.80, price: 1.25 },
    { id: 6, name: 'Helado Pingüino', category: 'helados', stock: 30, minStock: 15, cost: 0.40, price: 0.75 },
    { id: 7, name: 'Pasta Dental', category: 'higiene', stock: 18, minStock: 10, cost: 1.50, price: 2.25 },
    { id: 8, name: 'Chocolate Snickers', category: 'dulces', stock: 40, minStock: 20, cost: 0.50, price: 0.85 },
    { id: 9, name: 'Leche Vita 1L', category: 'bebidas', stock: 22, minStock: 15, cost: 0.90, price: 1.20 },
    { id: 10, name: "Papas Lay's", category: 'snacks', stock: 25, minStock: 15, cost: 1.10, price: 1.50 }
];

let sales = [];
let bankTransactions = [];
let cart = [];

const IVA_RATE = 0.15;

// Variables para gráficos
let ventasChart, topProductsChart;

// Elementos DOM
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');
const mainScreen = document.getElementById('main-screen');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const logoutBtn = document.getElementById('logout-btn');
const navItems = document.querySelectorAll('.nav-item');
const userNameSpan = document.getElementById('user-name');
const userRoleSpan = document.getElementById('user-role');
const userDisplayName = document.getElementById('user-display-name');
const body = document.body;

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    initTogglePassword();
    updateCurrentDate();
    initTimer();
});

function initEventListeners() {
    // Navegación entre pantallas
    document.getElementById('show-register')?.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('register');
    });

    document.getElementById('show-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('login');
    });

    document.getElementById('forgot-password')?.addEventListener('click', (e) => {
        e.preventDefault();
        showNotification('Contacta al administrador', 'info');
    });

    // Formularios
    loginForm?.addEventListener('submit', handleLogin);
    registerForm?.addEventListener('submit', handleRegister);
    logoutBtn?.addEventListener('click', handleLogout);

    // Navegación
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewName = item.dataset.view;
            showView(viewName);
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Búsqueda de productos
    document.getElementById('search-product')?.addEventListener('input', filterProducts);
    
    // Categorías
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterProducts();
        });
    });

    // Checkout
    document.getElementById('checkout-btn')?.addEventListener('click', showPaymentModal);
    document.getElementById('cancel-payment')?.addEventListener('click', () => {
        document.getElementById('payment-modal').classList.remove('active');
    });
    document.getElementById('confirm-payment')?.addEventListener('click', confirmPayment);

    // Tabs de pago
    document.querySelectorAll('.payment-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.payment-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            document.querySelectorAll('.payment-form').forEach(f => f.classList.remove('active'));
            document.getElementById(this.dataset.method + '-form').classList.add('active');
        });
    });

    // Tarjeta - mostrar cuotas si es crédito
    document.querySelectorAll('input[name="card-type"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const installments = document.getElementById('installments-field');
            installments.style.display = this.value === 'credito' ? 'block' : 'none';
        });
    });

    // Cerrar modales
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    // Banco
    document.querySelectorAll('input[name="tipo"]').forEach(radio => {
        radio.addEventListener('change', actualizarPreviewComision);
    });

    document.querySelectorAll('input[name="banco"]').forEach(radio => {
        radio.addEventListener('change', actualizarPreviewComision);
    });

    document.getElementById('monto-operacion')?.addEventListener('input', actualizarPreviewComision);
    document.getElementById('procesar-banco')?.addEventListener('click', procesarOperacionBancaria);

    // Inventario
    document.getElementById('add-product-btn')?.addEventListener('click', () => {
        document.getElementById('product-modal').classList.add('active');
    });

    document.getElementById('cancel-product')?.addEventListener('click', () => {
        document.getElementById('product-modal').classList.remove('active');
        document.getElementById('product-form').reset();
    });

    document.getElementById('save-product')?.addEventListener('click', saveNewProduct);
    document.getElementById('search-inventory')?.addEventListener('input', filterInventory);
    document.getElementById('show-low-stock')?.addEventListener('change', filterInventory);

    // Reportes
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateReports(this.dataset.period);
        });
    });

    // Range buttons en admin
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            if (ventasChart) updateCharts(this.dataset.range);
        });
    });

    // Click fuera de modales
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
}

function initTogglePassword() {
    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', function() {
            const input = this.closest('.input-wrapper').querySelector('input');
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.textContent = type === 'password' ? 'visibility_off' : 'visibility';
        });
    });
}

function initTimer() {
    // Temporizador para ofertas flash
    setInterval(() => {
        const timer = document.querySelector('.timer-digits');
        if (timer) {
            let [hours, minutes, seconds] = timer.textContent.split(':').map(Number);
            seconds--;
            if (seconds < 0) {
                seconds = 59;
                minutes--;
                if (minutes < 0) {
                    minutes = 59;
                    hours--;
                    if (hours < 0) {
                        hours = 2;
                        minutes = 44;
                        seconds = 10;
                    }
                }
            }
            timer.innerHTML = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
    }, 1000);
}

function updateCurrentDate() {
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('es-EC', options);
    }
}

// Autenticación
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        userNameSpan.textContent = user.name;
        userRoleSpan.textContent = user.role === 'admin' ? 'Administrador' : 'Usuario';
        
        if (userDisplayName) {
            userDisplayName.textContent = user.name.split(' ')[0];
        }

        // Aplicar color según rol
        body.className = user.role;
        
        if (user.role === 'admin') {
            showView('inicio-admin');
            initAdminCharts();
        } else {
            showView('inicio-usuario');
            loadRecommendedProducts();
        }

        showScreen('main');
        renderProducts();
        renderInventory();
        renderBankOperations();
        updateDashboard();
        
        showNotification(`¡Bienvenido ${user.name}!`, 'success');
    } else {
        showNotification('Credenciales incorrectas', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const terms = document.getElementById('terms').checked;

    if (!terms) {
        showNotification('Debes aceptar los términos', 'warning');
        return;
    }

    if (users.some(u => u.email === email)) {
        showNotification('El correo ya existe', 'error');
        return;
    }

    const newUser = {
        id: users.length + 1,
        name,
        email,
        password,
        role: 'usuario'
    };

    users.push(newUser);
    showNotification('Registro exitoso', 'success');
    showScreen('login');
    registerForm.reset();
}

function handleLogout() {
    currentUser = null;
    body.className = '';
    showScreen('login');
    loginForm.reset();
    cart = [];
    updateCart();
    showNotification('Sesión cerrada', 'info');
}

function showScreen(screen) {
    loginScreen.classList.remove('active');
    registerScreen.classList.remove('active');
    mainScreen.classList.remove('active');

    if (screen === 'login') {
        loginScreen.classList.add('active');
    } else if (screen === 'register') {
        registerScreen.classList.add('active');
    } else if (screen === 'main') {
        mainScreen.classList.add('active');
    }
}

function showView(viewName) {
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));

    if (viewName === 'inicio') {
        if (currentUser?.role === 'admin') {
            document.getElementById('view-inicio-admin').classList.add('active');
            if (ventasChart) updateCharts('today');
        } else {
            document.getElementById('view-inicio-usuario').classList.add('active');
        }
    } else {
        document.getElementById(`view-${viewName}`)?.classList.add('active');
    }
}

// Notificaciones
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span class="material-icons">${type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info'}</span>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===== FUNCIONES DE PRODUCTOS CORREGIDAS =====
function renderProducts() {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;

    const searchTerm = document.getElementById('search-product')?.value.toLowerCase() || '';
    const activeCategory = document.querySelector('.category-btn.active')?.dataset.category || 'all';

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
        return matchesSearch && matchesCategory && product.stock > 0;
    });

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 50px; color: var(--text-light);">
                <span class="material-icons" style="font-size: 48px;">search_off</span>
                <p>No se encontraron productos</p>
            </div>
        `;
        return;
    }

    productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" onclick="addToCart(${product.id})">
            <h4>${product.name}</h4>
            <div class="product-category">${product.category}</div>
            <div class="product-stock">Stock: ${product.stock} unidades</div>
            <div class="product-price">${product.price.toFixed(2)}</div>
        </div>
    `).join('');
}

function filterProducts() {
    renderProducts();
}

function loadRecommendedProducts() {
    const grid = document.getElementById('recommended-grid');
    if (!grid) return;

    const recommended = products.filter(p => p.stock > 10).slice(0, 4);
    
    grid.innerHTML = recommended.map((product, index) => `
        <div class="recommended-card" onclick="addToCart(${product.id})" style="animation-delay: ${index * 0.1}s">
            <div class="product-image">${getCategoryEmoji(product.category)}</div>
            <h4>${product.name}</h4>
            <div class="product-price">$${product.price.toFixed(2)}</div>
        </div>
    `).join('');
}

function getCategoryEmoji(category) {
    const emojis = {
        'bebidas': '🥤',
        'snacks': '🍿',
        'higiene': '🧼',
        'dulces': '🍬',
        'helados': '🍦'
    };
    return emojis[category] || '📦';
}

// ===== FUNCIONES DE CARRITO CORREGIDAS =====
window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product || product.stock <= 0) {
        showNotification('Producto sin stock', 'warning');
        return;
    }

    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem) {
        if (cartItem.quantity < product.stock) {
            cartItem.quantity++;
        } else {
            showNotification('Stock insuficiente', 'warning');
            return;
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`${product.name} agregado al carrito`, 'success');
};

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartIva = document.getElementById('cart-iva');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const cartSummary = document.getElementById('cart-summary');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }

    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <span class="material-icons">shopping_cart</span>
                    <p>Tu carrito está vacío</p>
                    <small>Agrega productos para comenzar</small>
                </div>
            `;
            if (cartSummary) cartSummary.style.display = 'none';
        } else {
            cartItems.innerHTML = cart.map(item => {
                const itemTotal = item.price * item.quantity;
                return `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <span class="cart-item-name">${item.name}</span>
                            <span class="cart-item-price">$${item.price.toFixed(2)} c/u</span>
                        </div>
                        <div class="cart-item-quantity">
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                        <span class="item-total">$${itemTotal.toFixed(2)}</span>
                    </div>
                `;
            }).join('');
            
            if (cartSummary) cartSummary.style.display = 'block';
        }
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;

    if (cartSubtotal) cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    if (cartIva) cartIva.textContent = `$${iva.toFixed(2)}`;
    if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;

    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

window.updateQuantity = function(productId, change) {
    const cartIndex = cart.findIndex(item => item.id === productId);
    
    if (cartIndex === -1) return;

    const product = products.find(p => p.id === productId);
    const newQuantity = cart[cartIndex].quantity + change;

    if (newQuantity <= 0) {
        cart.splice(cartIndex, 1);
    } else if (newQuantity <= product.stock) {
        cart[cartIndex].quantity = newQuantity;
    } else {
        showNotification('Stock insuficiente', 'warning');
    }

    updateCart();
};

window.toggleCart = function() {
    document.getElementById('cart-panel').classList.toggle('active');
};

function showPaymentModal() {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;

    document.getElementById('payment-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('payment-iva').textContent = `$${iva.toFixed(2)}`;
    document.getElementById('payment-total').textContent = `$${total.toFixed(2)}`;

    document.getElementById('payment-modal').classList.add('active');
}

function confirmPayment() {
    const method = document.querySelector('.payment-tab.active').dataset.method;
    
    if (method === 'transferencia') {
        const referencia = document.getElementById('referencia').value;
        if (!referencia) {
            showNotification('Ingresa el número de referencia', 'warning');
            return;
        }
        showNotification('Transferencia confirmada', 'success');
    } else {
        const cardNumber = document.getElementById('card-number').value;
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCvv = document.getElementById('card-cvv').value;
        const cardName = document.getElementById('card-name').value;
        const cardId = document.getElementById('card-id').value;
        const cardEmail = document.getElementById('card-email').value;

        if (!cardNumber || !cardExpiry || !cardCvv || !cardName || !cardId || !cardEmail) {
            showNotification('Completa todos los datos', 'warning');
            return;
        }

        const cardType = document.querySelector('input[name="card-type"]:checked').value;
        const installments = document.getElementById('installments-select')?.value;
        
        showNotification(`Pago con tarjeta ${cardType} aprobado`, 'success');
    }

    // Procesar venta
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) product.stock -= item.quantity;
    });

    const sale = {
        id: sales.length + 1,
        items: [...cart],
        total: parseFloat(document.getElementById('payment-total').textContent.replace('$', '')),
        method,
        date: new Date().toISOString()
    };

    sales.push(sale);
    
    cart = [];
    updateCart();
    document.getElementById('payment-modal').classList.remove('active');
    renderProducts();
    renderInventory();
    updateDashboard();
    document.getElementById('cart-panel').classList.remove('active');
    
    if (currentUser?.role === 'admin') {
        updateCharts('today');
    }
}

// Banco
function actualizarPreviewComision() {
    const tipo = document.querySelector('input[name="tipo"]:checked')?.value || 'deposito';
    const monto = parseFloat(document.getElementById('monto-operacion')?.value) || 0;
    const comision = tipo === 'deposito' ? 0.50 : 1.00;

    document.getElementById('preview-monto').textContent = `$${monto.toFixed(2)}`;
    document.getElementById('preview-comision').textContent = `+$${comision.toFixed(2)}`;
    document.getElementById('preview-total').textContent = `$${(monto + comision).toFixed(2)}`;
}

function procesarOperacionBancaria() {
    const tipo = document.querySelector('input[name="tipo"]:checked')?.value;
    const banco = document.querySelector('input[name="banco"]:checked')?.value;
    const cliente = document.getElementById('cliente-nombre').value || 'Cliente';
    const monto = parseFloat(document.getElementById('monto-operacion').value) || 0;
    const comision = tipo === 'deposito' ? 0.50 : 1.00;

    if (monto <= 0) {
        showNotification('Ingresa un monto válido', 'warning');
        return;
    }

    const transaction = {
        id: bankTransactions.length + 1,
        cliente,
        banco: banco === 'pichincha' ? 'Banco Pichincha' : 'Banco Guayaquil',
        tipo,
        monto,
        comision,
        total: monto + comision,
        fecha: new Date().toISOString()
    };

    bankTransactions.push(transaction);
    renderBankOperations();
    updateDashboard();

    document.getElementById('cliente-nombre').value = '';
    document.getElementById('monto-operacion').value = '10.00';
    actualizarPreviewComision();

    showNotification('Operación procesada', 'success');
}

function renderBankOperations() {
    const operationsList = document.getElementById('operations-list');
    const comisionesDia = document.getElementById('comisiones-dia');
    
    if (!operationsList) return;

    const today = new Date().toDateString();
    const todayTransactions = bankTransactions.filter(t => 
        new Date(t.fecha).toDateString() === today
    );

    const comisionesTotal = todayTransactions.reduce((sum, t) => sum + t.comision, 0);
    if (comisionesDia) comisionesDia.textContent = `$${comisionesTotal.toFixed(2)}`;

    const recent = [...bankTransactions].reverse().slice(0, 5);

    operationsList.innerHTML = recent.map(t => `
        <div class="operation-item">
            <div>
                <strong>${t.cliente}</strong>
                <div>${t.banco} - ${t.tipo}</div>
            </div>
            <div>$${t.monto.toFixed(2)}</div>
        </div>
    `).join('');
}

// Inventario
function renderInventory() {
    const inventoryGrid = document.getElementById('inventory-grid');
    if (!inventoryGrid) return;

    const searchTerm = document.getElementById('search-inventory')?.value.toLowerCase() || '';
    const filterLowStock = document.getElementById('show-low-stock')?.checked || false;

    let filteredProducts = products;

    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm)
        );
    }

    if (filterLowStock) {
        filteredProducts = filteredProducts.filter(p => p.stock < p.minStock);
    }

    const lowStockCount = products.filter(p => p.stock < p.minStock).length;
    const stockAlert = document.getElementById('stock-alert');
    if (stockAlert) {
        stockAlert.style.display = lowStockCount > 0 ? 'flex' : 'none';
        document.getElementById('stock-bajo-count').textContent = `${lowStockCount} productos bajos`;
    }

    inventoryGrid.innerHTML = filteredProducts.map(p => {
        const margin = ((p.price - p.cost) / p.price * 100).toFixed(1);
        const isLowStock = p.stock < p.minStock;
        
        return `
            <div class="inventory-card ${isLowStock ? 'low-stock' : ''}">
                <div class="card-header">
                    <h4>${p.name}</h4>
                    <span class="stock-badge ${isLowStock ? 'warning' : 'normal'}">
                        ${isLowStock ? '⚠️ Bajo' : '✓ OK'}
                    </span>
                </div>
                <div class="card-details">
                    <div><span>Stock:</span> ${p.stock} / ${p.minStock}</div>
                    <div><span>Costo:</span> $${p.cost.toFixed(2)}</div>
                    <div><span>Precio:</span> $${p.price.toFixed(2)}</div>
                    <div><span>Margen:</span> ${margin}%</div>
                </div>
                <div class="card-actions">
                    <button class="btn-icon" onclick="editProduct(${p.id})">✏️</button>
                    <button class="btn-icon" onclick="deleteProduct(${p.id})">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function filterInventory() {
    renderInventory();
}

function saveNewProduct() {
    const name = document.getElementById('product-name').value;
    const category = document.getElementById('product-category').value;
    const stock = parseInt(document.getElementById('product-stock').value);
    const minStock = parseInt(document.getElementById('product-min-stock').value);
    const cost = parseFloat(document.getElementById('product-cost').value);
    const price = parseFloat(document.getElementById('product-price').value);

    if (!name || isNaN(stock) || isNaN(minStock) || isNaN(cost) || isNaN(price)) {
        showNotification('Completa todos los campos', 'warning');
        return;
    }

    const newProduct = {
        id: products.length + 1,
        name,
        category,
        stock,
        minStock,
        cost,
        price
    };

    products.push(newProduct);
    renderInventory();
    renderProducts();

    document.getElementById('product-modal').classList.remove('active');
    document.getElementById('product-form').reset();

    showNotification('Producto agregado', 'success');
}

window.editProduct = function(productId) {
    showNotification('Función de edición en desarrollo', 'info');
};

window.deleteProduct = function(productId) {
    if (confirm('¿Eliminar producto?')) {
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products.splice(index, 1);
            renderInventory();
            renderProducts();
            showNotification('Producto eliminado', 'success');
        }
    }
};

window.reorderProduct = function(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.stock = product.minStock + 10;
        renderInventory();
        showNotification(`Reordenando ${product.name}`, 'success');
    }
};

// Dashboard
function updateDashboard() {
    const today = new Date().toDateString();
    const todaySales = sales.filter(s => new Date(s.date).toDateString() === today);
    const todayBankOps = bankTransactions.filter(t => new Date(t.fecha).toDateString() === today);

    const ventasTotal = todaySales.reduce((sum, s) => sum + s.total, 0);
    const lowStockCount = products.filter(p => p.stock < p.minStock).length;
    const comisionesTotal = todayBankOps.reduce((sum, t) => sum + t.comision, 0);
    const transaccionesCount = todaySales.length + todayBankOps.length;
    const clientesCount = new Set(todaySales.map(s => s.items[0]?.id)).size || 89;

    // Actualizar KPIs admin
    const kpiVentas = document.getElementById('kpi-ventas-valor');
    const kpiTransacciones = document.getElementById('kpi-transacciones-valor');
    const kpiClientes = document.getElementById('kpi-clientes-valor');
    const kpiStock = document.getElementById('kpi-stock-valor');
    
    if (kpiVentas) kpiVentas.textContent = `$${ventasTotal.toFixed(2)}`;
    if (kpiTransacciones) kpiTransacciones.textContent = transaccionesCount;
    if (kpiClientes) kpiClientes.textContent = clientesCount;
    if (kpiStock) kpiStock.textContent = lowStockCount;

    // Actualizar stock alerts
    const stockAlerts = document.getElementById('stock-alerts-list');
    if (stockAlerts) {
        const lowStockProducts = products.filter(p => p.stock < p.minStock);
        stockAlerts.innerHTML = lowStockProducts.map(p => `
            <div class="alert-item ${p.stock < p.minStock - 5 ? 'critical' : 'warning'}">
                <span class="alert-icon">${p.stock < p.minStock - 5 ? '🔴' : '⚠️'}</span>
                <div class="alert-content">
                    <span class="alert-product">${p.name}</span>
                    <span class="alert-desc">Stock: ${p.stock} / Mínimo: ${p.minStock}</span>
                </div>
                <button class="alert-action ${p.stock < p.minStock - 5 ? 'urgent' : ''}" onclick="reorderProduct(${p.id})">
                    ${p.stock < p.minStock - 5 ? 'Urgente' : 'Reordenar'}
                </button>
            </div>
        `).join('');
    }
}

// Gráficos Admin
function initAdminCharts() {
    // Ventas Chart
    const ventasCtx = document.getElementById('ventas-chart')?.getContext('2d');
    if (ventasCtx) {
        ventasChart = new Chart(ventasCtx, {
            type: 'line',
            data: {
                labels: ['8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm'],
                datasets: [{
                    label: 'Ventas hoy',
                    data: [45, 78, 92, 110, 85, 142, 98],
                    borderColor: '#2196F3',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // Top Products Chart
    const topCtx = document.getElementById('top-products-chart')?.getContext('2d');
    if (topCtx) {
        topProductsChart = new Chart(topCtx, {
            type: 'doughnut',
            data: {
                labels: ['Coca Cola', 'Doritos', 'Helado', 'Snickers', 'Agua'],
                datasets: [{
                    data: [45, 38, 30, 25, 22],
                    backgroundColor: ['#4CAF50', '#FF9800', '#2196F3', '#9C27B0', '#00BCD4']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
}

function updateCharts(period) {
    if (!ventasChart) return;

    let ventasData;
    let labels;

    switch(period) {
        case 'today':
            ventasData = [45, 78, 92, 110, 85, 142, 98];
            labels = ['8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm'];
            break;
        case 'week':
            ventasData = [1120, 1350, 980, 1450, 1680, 2100, 1850];
            labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
            break;
        case 'month':
            ventasData = [4500, 5200, 4800, 6100, 5900, 6800];
            labels = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'];
            break;
    }

    ventasChart.data.labels = labels;
    ventasChart.data.datasets[0].data = ventasData;
    ventasChart.update();
}

// Reportes
function updateReports(period = 'week') {
    const now = new Date();
    let startDate;

    switch(period) {
        case 'week': startDate = new Date(now.setDate(now.getDate() - 7)); break;
        case 'month': startDate = new Date(now.setMonth(now.getMonth() - 1)); break;
        case 'year': startDate = new Date(now.setFullYear(now.getFullYear() - 1)); break;
        default: startDate = new Date(now.setDate(now.getDate() - 7));
    }

    const periodSales = sales.filter(s => new Date(s.date) >= startDate);
    const total = periodSales.reduce((sum, s) => sum + s.total, 0);
    const ganancia = periodSales.reduce((sum, s) => {
        const cost = s.items.reduce((itemSum, item) => {
            const product = products.find(p => p.id === item.id);
            return itemSum + (product ? product.cost * item.quantity : 0);
        }, 0);
        return sum + (s.total - cost);
    }, 0);

    const reportVentas = document.getElementById('report-ventas');
    const reportGanancia = document.getElementById('report-ganancia');
    
    if (reportVentas) reportVentas.textContent = `$${total.toFixed(2)}`;
    if (reportGanancia) reportGanancia.textContent = `$${ganancia.toFixed(2)}`;

    // Top products
    const productCount = {};
    periodSales.forEach(sale => {
        sale.items.forEach(item => {
            productCount[item.name] = (productCount[item.name] || 0) + item.quantity;
        });
    });

    const topProducts = Object.entries(productCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    const tbody = document.getElementById('top-products-body');
    if (tbody) {
        tbody.innerHTML = topProducts.map(([name, count]) => {
            const product = products.find(p => p.name === name);
            return `
                <tr>
                    <td>${name}</td>
                    <td>${count}</td>
                    <td>$${(count * (product?.price || 0)).toFixed(2)}</td>
                </tr>
            `;
        }).join('');
    }
}

// Filtros y navegación
window.filterByCategory = function(category) {
    showView('ventas');
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    filterProducts();
};

// Carrusel de categorías
let categoryPosition = 0;
window.slideCategories = function(direction) {
    const track = document.getElementById('categories-track');
    const cardWidth = 170;
    const maxPosition = (track.children.length - 1) * cardWidth;

    if (direction === 'prev') {
        categoryPosition = Math.max(0, categoryPosition - cardWidth);
    } else {
        categoryPosition = Math.min(maxPosition, categoryPosition + cardWidth);
    }

    track.style.transform = `translateX(-${categoryPosition}px)`;
};