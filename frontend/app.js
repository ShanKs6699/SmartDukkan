// ================= API CONFIG =================
const API_BASE = window.SMARTDUKAAN_API_URL || 'http://localhost:5000';
const OCR_BASE = window.SMARTDUKAAN_OCR_URL || 'http://localhost:8001';

// ================= STATE =================
let authToken = localStorage.getItem('sd_token') || '';
let currentUser = null;
try {
  currentUser = JSON.parse(localStorage.getItem('sd_user') || 'null');
} catch {
  currentUser = null;
}

let isLiveMode = false;

// Demo seed data (used automatically when offline / not signed in to backend)
let products = [
  { _id: 'demo-1', sku: 'SD-101', name: 'Rice 5kg', price: 450, stock: 24, category: 'Grains' },
  { _id: 'demo-2', sku: 'SD-102', name: 'Cooking Oil 1L', price: 145, stock: 3, category: 'Oil' },
  { _id: 'demo-3', sku: 'SD-103', name: 'Sugar 1kg', price: 44, stock: 40, category: 'Pantry' },
  { _id: 'demo-4', sku: 'SD-104', name: 'Tea Pack 250g', price: 120, stock: 4, category: 'Beverages' }
];

let transactions = [
  { order: '3 Item(s) Order', phone: '9876543210', date: '23 Dec 2026', mode: 'CASH', amount: 639 },
  { order: 'Ramesh Verma', phone: '9830011223', date: '22 Dec 2026', mode: 'UPI', amount: 1450 },
  { order: 'Anil Traders (Settled)', phone: '9123456789', date: '22 Dec 2026', mode: 'KHATA', amount: 2200 },
  { order: '5 Item(s) Order', phone: '9000123456', date: '21 Dec 2026', mode: 'UPI', amount: 920 }
];

let expenses = [
  { _id: 'exp-1', title: 'Shop Rent (Dec)', category: 'Rent', date: '05 Dec 2026', amount: 8500 },
  { _id: 'exp-2', title: 'Electricity Bill', category: 'Utilities', date: '12 Dec 2026', amount: 2150 },
  { _id: 'exp-3', title: 'Wholesale Delivery', category: 'Transport', date: '18 Dec 2026', amount: 1750 }
];

let khataEntries = [
  { _id: 'k-1', name: 'Mahesh Kumar', phone: '9820011001', date: '15 Dec 2026', amount: 1250, settled: false },
  { _id: 'k-2', name: 'Priya Sharma', phone: '9711223344', date: '19 Dec 2026', amount: 780, settled: false },
  { _id: 'k-3', name: 'Anil Traders', phone: '9123456789', date: '10 Dec 2026', amount: 2200, settled: true }
];

let ocrItems = [];
let currentLang = 'en';
let paymentMode = 'CASH';
let ledgerFilter = 'ALL';
let invFilter = 'ALL';
let authMode = 'login';
let cart = [{ _id: 'demo-1', name: 'Rice 5kg', price: 450, qty: 1 }];
let nextProdId = 5;
let nextKhataId = 4;

const i18n = {
  en: {
    portalTitle: 'Merchant Portal',
    navReports: 'Financial Reports',
    navBilling: 'Billing (POS)',
    navInventory: 'Inventory (Stock)',
    navExpenses: 'Expense Tracker',
    navKhata: 'Khata / Credit',
    navOcr: 'OCR Scanner',
    navProfile: 'Shop Profile',
    stockStatusHead: 'Stock Status',
    restockBtn: 'Restock Low Items',
    kpiRevenue: 'Total Revenue',
    kpiExpenses: 'Total Expenses',
    kpiBalance: 'Net Balance',
    kpiStock: 'Total Stock Value',
    recentLedger: 'RECENT TRANSACTIONS LEDGER',
    posCatalog: 'POS_CATALOG // QUICK ADD',
    billSummary: 'BILL_SUMMARY & GST',
    subtotal: 'Subtotal:',
    gstRate: 'GST Rate:',
    totalTax: 'Total Tax (GST):',
    grandTotal: 'Grand Total:',
    checkoutMode: 'Checkout Mode',
    completeBtn: 'Complete Checkout',
    invTitle: 'INVENTORY_STOCK_MANAGEMENT.DB',
    expTitle: 'EXPENSE_TRACKER.LOG',
    khataTitle: 'KHATA_CREDIT_LEDGER.DB',
    ocrTitle: 'OCR_INVOICE_SCANNER.SYS',
    profileTitle: 'SHOP_PROFILE_SETTINGS.CFG'
  },
  hi: {
    portalTitle: 'व्यापारी पोर्टल',
    navReports: 'वित्तीय रिपोर्ट',
    navBilling: 'बिलिंग (POS)',
    navInventory: 'इन्वेंट्री (स्टॉक)',
    navExpenses: 'खर्च ट्रैकर',
    navKhata: 'खाता / उधार',
    navOcr: 'ओसीआर स्कैनर',
    navProfile: 'दुकान प्रोफ़ाइल',
    stockStatusHead: 'स्टॉक स्थिति',
    restockBtn: 'कम स्टॉक भरें',
    kpiRevenue: 'कुल आय',
    kpiExpenses: 'कुल खर्चे',
    kpiBalance: 'शुद्ध शेष',
    kpiStock: 'कुल स्टॉक मूल्य',
    recentLedger: 'हाल के लेन-देन का बहीखाता',
    posCatalog: 'उत्पाद सूची // तुरंत जोड़ें',
    billSummary: 'बिल सारांश और जीएसटी',
    subtotal: 'उप-योग:',
    gstRate: 'जीएसटी दर:',
    totalTax: 'कुल कर (जीएसटी):',
    grandTotal: 'कुल योग:',
    checkoutMode: 'चेकआउट मोड',
    completeBtn: 'चेकआउट पूरा करें',
    invTitle: 'इन्वेंट्री स्टॉक प्रबंधन',
    expTitle: 'खर्च ट्रैकर लॉग',
    khataTitle: 'खाता एवं उधार बही',
    ocrTitle: 'ओसीआर इनवॉइस स्कैनर',
    profileTitle: 'दुकान प्रोफ़ाइल सेटिंग्स'
  }
};

// ================= HELPERS =================
function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return String(isoOrDate || '');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function todayLabel() {
  return formatDate(new Date());
}

function showToast(id, msg, isError = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 4000);
}

function updateModeBadge() {
  const pill = document.getElementById('api-status-pill');
  const logoutBtn = document.getElementById('logout-btn');
  const authBtn = document.getElementById('auth-btn');
  if (pill) {
    pill.textContent = isLiveMode ? 'LIVE API' : 'DEMO MODE';
    pill.className = 'pill ' + (isLiveMode ? 'stock-safe' : 'stock-low');
    pill.style.fontSize = '10px';
  }
  if (logoutBtn) logoutBtn.style.display = authToken ? 'inline-flex' : 'none';
  if (authBtn) {
    if (currentUser && (currentUser.shopName || currentUser.username)) {
      authBtn.textContent = currentUser.shopName || currentUser.username;
    } else {
      authBtn.textContent = 'Login / Sign Up';
    }
  }
  if (currentUser) {
    const storeEl = document.getElementById('store-name-label');
    const gstEl = document.getElementById('store-gstin-label');
    if (storeEl) storeEl.textContent = (currentUser.shopName || currentUser.username || 'SMARTDUKAAN STORE').toUpperCase();
    if (gstEl && currentUser.gstin) gstEl.textContent = currentUser.gstin;
  }
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ================= BACKEND DATA SYNC =================
async function syncFromBackend() {
  if (!authToken) {
    isLiveMode = false;
    updateModeBadge();
    renderAll();
    return;
  }
  try {
    const [invRes, txRes, unpaidRes, paidRes, expRes, profileRes] = await Promise.all([
      apiFetch('/api/inventory'),
      apiFetch('/api/transactions'),
      apiFetch('/api/khata'),
      apiFetch('/api/khata/paid'),
      apiFetch('/api/expenses'),
      apiFetch('/api/profile')
    ]);

    products = (invRes || []).map((item, idx) => ({
      _id: item._id,
      sku: `SD-${String(idx + 101)}`,
      name: item.name,
      price: Number(item.price || 0),
      stock: Number(item.stock || 0),
      category: item.category || 'General'
    }));

    // Build ledger matching backend revenue logic: CASH + UPI transactions + PAID Khata only
    const cashUpiTx = (txRes || [])
      .filter(tx => tx.paymentMethod === 'CASH' || tx.paymentMethod === 'UPI')
      .map(tx => ({
        _id: tx._id,
        order: Array.isArray(tx.items) ? `${tx.items.reduce((s, i) => s + Number(i.qty || 1), 0)} Item(s) Order` : 'POS Order',
        phone: '—',
        date: formatDate(tx.date),
        rawDate: new Date(tx.date || 0).getTime(),
        mode: tx.paymentMethod,
        amount: Number(tx.totalAmount || 0)
      }));

    const unpaid = (unpaidRes || []).map(k => ({
      _id: k._id,
      name: k.customerName,
      phone: k.phone || '—',
      date: formatDate(k.date),
      amount: Number(k.dueAmount || 0),
      settled: false
    }));
    const paid = (paidRes || []).map(k => ({
      _id: k._id,
      name: k.customerName,
      phone: k.phone || '—',
      date: formatDate(k.date),
      rawDate: new Date(k.date || 0).getTime(),
      amount: Number(k.dueAmount || 0),
      settled: true
    }));
    khataEntries = [...unpaid, ...paid];

    const paidKhataTx = paid.map(k => ({
      _id: `khata-${k._id}`,
      order: `${k.name} (Settled)`,
      phone: k.phone,
      date: k.date,
      rawDate: k.rawDate,
      mode: 'KHATA',
      amount: k.amount
    }));

    transactions = [...cashUpiTx, ...paidKhataTx].sort((a, b) => (b.rawDate || 0) - (a.rawDate || 0));

    expenses = (expRes || []).map(ex => ({
      _id: ex._id,
      title: ex.description,
      category: ex.category || 'Utilities',
      date: formatDate(ex.date),
      amount: Number(ex.amount || 0)
    }));

    if (profileRes) {
      currentUser = profileRes;
      localStorage.setItem('sd_user', JSON.stringify(profileRes));
    }

    // Keep cart only with valid product IDs
    cart = cart.filter(c => products.some(p => p._id === c._id));
    isLiveMode = true;
  } catch (err) {
    console.warn('Backend sync failed, staying in demo mode:', err.message);
    if (err.status === 401 || err.status === 403) {
      authToken = '';
      currentUser = null;
      localStorage.removeItem('sd_token');
      localStorage.removeItem('sd_user');
    }
    isLiveMode = false;
  }
  updateModeBadge();
  renderAll();
}

// ================= THEME TOGGLE =================
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  document.getElementById('theme-label').textContent = next === 'dark' ? 'Light' : 'Dark';
  document.getElementById('theme-icon').innerHTML = next === 'dark'
    ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
}

// ================= WINDOW CONTROLS =================
function toggleWinMin(btn) {
  const win = btn.closest('.os-window');
  if (win) win.classList.toggle('minimized');
}

function toggleWinMax(btn) {
  const win = btn.closest('.os-window');
  if (win) win.classList.toggle('expanded');
}

function dismissAlert(hide) {
  document.getElementById('alert-widget').style.display = hide ? 'none' : 'block';
  document.getElementById('restore-alert-btn').style.display = hide ? 'inline-flex' : 'none';
}

// ================= NAVIGATION =================
function toggleNavMenu(e) {
  if (e) e.stopPropagation();
  const dd = document.getElementById('nav-dropdown');
  const btn = document.getElementById('menu-btn');
  const isOpen = dd.classList.toggle('open');
  if (btn) btn.setAttribute('aria-expanded', String(isOpen));
}

function closeNavMenu() {
  const dd = document.getElementById('nav-dropdown');
  const btn = document.getElementById('menu-btn');
  if (dd) dd.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function switchView(view) {
  closeNavMenu();
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.querySelectorAll('.nav-node').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.side === view);
  });

  const landingEl = document.getElementById('view-landing');
  const shellEl = document.getElementById('portal-shell');
  document.querySelectorAll('#portal-shell .view-section').forEach(sec => sec.classList.remove('active'));

  if (view === 'landing') {
    landingEl.classList.add('active');
    shellEl.style.display = 'none';
  } else {
    landingEl.classList.remove('active');
    shellEl.style.display = 'grid';
    const target = document.getElementById('view-' + view);
    if (target) target.classList.add('active');
  }
  renderAll();
}

function openLowStockInventory() {
  invFilter = 'LOW';
  switchView('inventory');
  updateInvFilterButtons();
  renderInventory();
}

function toggleLang() {
  currentLang = currentLang === 'en' ? 'hi' : 'en';
  const dict = i18n[currentLang];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
}

// ================= AUTH MODAL (REAL BACKEND) =================
function openAuthModal(mode) {
  switchAuthMode(mode || 'login');
  const modal = document.getElementById('auth-modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function handleModalBackdrop(e) {
  if (e.target.id === 'auth-modal') closeAuthModal();
}

function switchAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === 'signup';
  document.getElementById('auth-modal-title').textContent = isSignup ? 'SMARTDUKAAN // SIGNUP' : 'SMARTDUKAAN // LOGIN';
  document.getElementById('signup-fields-wrap').style.display = isSignup ? 'block' : 'none';
  document.getElementById('signup-extra-wrap').style.display = isSignup ? 'block' : 'none';
  document.getElementById('auth-username').placeholder = isSignup ? 'Choose a username' : 'Enter your username';
  document.getElementById('auth-pass').placeholder = isSignup ? 'Create a password' : 'Enter your password';

  // Match required fields from main branch SignupView
  ['auth-email', 'auth-store', 'auth-owner', 'auth-phone', 'auth-address', 'auth-gstin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.required = isSignup;
  });

  document.getElementById('auth-submit-btn').textContent = isSignup ? 'Complete Sign Up' : 'Login';
  document.getElementById('auth-switch-hint').innerHTML = isSignup
    ? 'Already have an account? <button type="button" style="background:none; border:none; padding:0; color:var(--text); font-weight:700; text-decoration:underline; cursor:pointer; font-family:var(--font-mono);" onclick="switchAuthMode(\'login\')">Login</button>'
    : 'Don\'t have an account? <button type="button" style="background:none; border:none; padding:0; color:var(--text); font-weight:700; text-decoration:underline; cursor:pointer; font-family:var(--font-mono);" onclick="switchAuthMode(\'signup\')">Sign Up</button>';

  const loginTab = document.getElementById('tab-login');
  const signupTab = document.getElementById('tab-signup');
  loginTab.className = 'brutal-btn ' + (isSignup ? 'white' : 'lime');
  signupTab.className = 'brutal-btn ' + (isSignup ? 'lime' : 'white');
  loginTab.style.justifyContent = 'center';
  signupTab.style.justifyContent = 'center';
  document.getElementById('auth-toast').classList.remove('show');
}

function enterDemoMode() {
  isLiveMode = false;
  updateModeBadge();
  closeAuthModal();
  switchView('reports');
}

async function submitAuth(e) {
  e.preventDefault();
  const username = document.getElementById('auth-username').value.trim();
  const password = document.getElementById('auth-pass').value;
  const submitBtn = document.getElementById('auth-submit-btn');

  submitBtn.disabled = true;
  submitBtn.textContent = authMode === 'signup' ? 'Creating Account...' : 'Logging in...';

  try {
    if (authMode === 'signup') {
      const formData = {
        username,
        email: document.getElementById('auth-email').value.trim(),
        password,
        shopName: document.getElementById('auth-store').value.trim(),
        ownerName: document.getElementById('auth-owner').value.trim(),
        phone: document.getElementById('auth-phone').value.trim(),
        address: document.getElementById('auth-address').value.trim(),
        gstin: document.getElementById('auth-gstin').value.trim()
      };

      await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      showToast('auth-toast', 'Account created successfully! Redirecting to login...', false);
      setTimeout(() => {
        switchAuthMode('login');
        document.getElementById('auth-username').value = username;
        document.getElementById('auth-pass').value = '';
      }, 1500);
      return;
    }

    const loginData = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });

    authToken = loginData.token;
    currentUser = loginData.user || { username: loginData.username };
    localStorage.setItem('sd_token', authToken);
    localStorage.setItem('sd_user', JSON.stringify(currentUser));
    isLiveMode = true;

    showToast('auth-toast', 'Login successful! Loading your store...', false);
    await syncFromBackend();
    setTimeout(() => {
      closeAuthModal();
      switchView('reports');
    }, 450);
  } catch (err) {
    if (err.status) {
      showToast('auth-toast', err.message || (authMode === 'signup' ? 'Registration failed.' : 'Login failed.'), true);
    } else {
      showToast(
        'auth-toast',
        authMode === 'signup'
          ? 'Cannot connect to backend server.'
          : 'Cannot connect to backend server. Make sure server.js is running.',
        true
      );
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = authMode === 'signup' ? 'Complete Sign Up' : 'Login';
  }
}

function logoutUser() {
  authToken = '';
  currentUser = null;
  isLiveMode = false;
  localStorage.removeItem('sd_token');
  localStorage.removeItem('sd_user');
  updateModeBadge();
  switchView('landing');
}

// ================= RENDER: SYSTEM ALERT =================
function renderAlerts() {
  const container = document.getElementById('alert-list');
  const lowItems = products.filter(p => p.stock < 5);
  const safeItems = products.filter(p => p.stock >= 5);

  const ordered = [
    ...lowItems.map(p => ({ ...p, isLow: true })),
    ...safeItems.map(p => ({ ...p, isLow: false }))
  ];

  if (ordered.length === 0) {
    container.innerHTML = '<div style="font-size:12px; color:var(--text-muted);">No inventory items yet.</div>';
    return;
  }

  container.innerHTML = ordered.map(p => `
    <div class="alert-item ${p.isLow ? 'low' : 'safe'}">
      <span><strong>${p.name}</strong></span>
      <span class="alert-badge mono-num">${p.stock} ${p.isLow ? 'LOW' : 'SAFE'}</span>
    </div>
  `).join('');
}

// ================= RENDER: REPORTS & KPIS =================
function renderKPIs() {
  // Revenue = CASH + UPI transactions + settled (PAID) Khata entries
  const revenue = transactions
    .filter(t => t.mode === 'CASH' || t.mode === 'UPI' || t.mode === 'KHATA')
    .reduce((s, t) => s + t.amount, 0);
  const totalExp = expenses.reduce((s, ex) => s + ex.amount, 0);
  const net = revenue - totalExp;
  const stockVal = products.reduce((s, p) => s + (p.price * p.stock), 0);

  document.getElementById('kpi-revenue').textContent = '+' + formatINR(revenue);
  document.getElementById('kpi-expenses').textContent = '-' + formatINR(totalExp);
  document.getElementById('kpi-balance').textContent = formatINR(net);
  document.getElementById('kpi-stock').textContent = formatINR(stockVal);
}

function setLedgerFilter(mode) {
  ledgerFilter = mode;
  document.querySelectorAll('[data-ledger-filter]').forEach(btn => {
    btn.className = 'brutal-btn sm ' + (btn.dataset.ledgerFilter === mode ? 'lime' : 'white');
  });
  renderLedger();
}

function renderLedger() {
  const tbody = document.getElementById('ledger-tbody');
  const filtered = ledgerFilter === 'ALL' ? transactions : transactions.filter(t => t.mode === ledgerFilter);
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No matching transactions.</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(t => {
    const pillClass = t.mode === 'CASH' ? 'cash' : (t.mode === 'UPI' ? 'upi' : 'khata');
    return `
      <tr>
        <td><strong>${t.order}</strong></td>
        <td class="mono-num">${t.phone}</td>
        <td class="mono-num">${t.date}</td>
        <td><span class="pill ${pillClass}">${t.mode}</span></td>
        <td class="mono-num" style="text-align:right; font-weight:700;">+${formatINR(t.amount)}</td>
      </tr>
    `;
  }).join('');
}

// ================= RENDER: BILLING (POS) =================
function renderCatalog() {
  const q = (document.getElementById('pos-search').value || '').toLowerCase();
  const grid = document.getElementById('catalog-grid');
  const filtered = products.filter(p => p.name.toLowerCase().includes(q));
  if (filtered.length === 0) {
    grid.innerHTML = '<div style="font-size:13px; color:var(--text-muted); padding:12px 0;">No matching products.</div>';
    return;
  }
  grid.innerHTML = filtered.map(p => {
    const isLow = p.stock < 5;
    return `
      <div class="product-tile ${isLow ? 'low-tile' : ''}">
        <div>
          <div class="display" style="font-size:15px;">${p.name}</div>
          <div class="mono-num" style="font-size:13px; margin-top:4px;">${formatINR(p.price)}</div>
          <div style="margin-top:6px;">
            <span class="pill ${isLow ? 'stock-low' : 'stock-safe'}">Stock: ${p.stock}</span>
          </div>
        </div>
        <button type="button" class="brutal-btn lime" style="justify-content:center; padding:6px 10px;" ${p.stock <= 0 ? 'disabled' : ''} onclick="addToCart('${p._id}')">
          ${p.stock <= 0 ? 'OUT' : '+ ADD'}
        </button>
      </div>
    `;
  }).join('');
}

function addToCart(id) {
  const prod = products.find(p => p._id === id);
  if (!prod || prod.stock <= 0) return;
  const existing = cart.find(c => c._id === id);
  if (existing) {
    if (existing.qty >= prod.stock) {
      showToast('checkout-toast', `Only ${prod.stock} unit(s) of ${prod.name} available.`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ _id: prod._id, name: prod.name, price: prod.price, qty: 1 });
  }
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(c => c._id === id);
  const prod = products.find(p => p._id === id);
  if (!item) return;
  const nextQty = item.qty + delta;
  if (delta > 0 && prod && nextQty > prod.stock) {
    showToast('checkout-toast', `Max stock reached for ${prod.name}.`);
    return;
  }
  item.qty = nextQty;
  if (item.qty <= 0) cart = cart.filter(c => c._id !== id);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function setPayMode(mode) {
  paymentMode = mode;
  document.querySelectorAll('[data-mode]').forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.classList.remove('lime', 'cyan', 'cobalt', 'white');
    if (!active) btn.classList.add('white');
    else if (mode === 'CASH') btn.classList.add('lime');
    else if (mode === 'UPI') btn.classList.add('cyan');
    else btn.classList.add('cobalt');
  });
  document.getElementById('upi-qr-box').style.display = mode === 'UPI' ? 'block' : 'none';
}

function renderCart() {
  const container = document.getElementById('cart-items');
  if (cart.length === 0) {
    container.innerHTML = '<div style="font-size:13px; color:var(--text-muted); padding:12px 0;">Cart is empty. Click + ADD on any item.</div>';
  } else {
    container.innerHTML = cart.map(c => `
      <div class="cart-row">
        <span style="flex:1;"><strong>${c.name}</strong></span>
        <div style="display:flex; align-items:center; gap:6px;">
          <button type="button" class="qty-btn" onclick="changeQty('${c._id}', -1)">-</button>
          <span class="mono-num" style="min-width:18px; text-align:center;">${c.qty}</span>
          <button type="button" class="qty-btn" onclick="changeQty('${c._id}', 1)">+</button>
        </div>
        <span class="mono-num" style="min-width:74px; text-align:right; font-weight:700;">${formatINR(c.price * c.qty)}</span>
      </div>
    `).join('');
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const rate = Number(document.getElementById('gst-select').value || 0);
  const gst = (subtotal * rate) / 100;
  const total = subtotal + gst;

  document.getElementById('sum-subtotal').textContent = formatINR(subtotal);
  document.getElementById('sum-gst').textContent = '+' + formatINR(gst);
  document.getElementById('sum-total').textContent = formatINR(total);
  document.getElementById('qr-amount').textContent = formatINR(total);
}

async function completeCheckout() {
  if (cart.length === 0) {
    showToast('checkout-toast', 'Add at least one item before checkout.');
    return;
  }

  const custName = document.getElementById('cust-name').value.trim();
  const custPhone = document.getElementById('cust-phone').value.trim();

  if (paymentMode === 'KHATA' && !custName) {
    showToast('checkout-toast', 'Customer name is required for KHATA checkout.');
    return;
  }

  if (isLiveMode) {
    try {
      const payload = {
        items: cart.map(c => ({ _id: c._id, qty: c.qty })),
        paymentMethod: paymentMode,
        customerDetails: { name: custName, phone: custPhone }
      };
      const res = await apiFetch('/api/billing', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      cart = [];
      document.getElementById('cust-name').value = '';
      document.getElementById('cust-phone').value = '';
      const serverAmt = res.transaction ? Number(res.transaction.totalAmount) : 0;
      showToast('checkout-toast', `Saved to backend (${paymentMode}) — ${formatINR(serverAmt)}!`);
      await syncFromBackend();
    } catch (err) {
      showToast('checkout-toast', err.message);
    }
    return;
  }

  // Offline demo fallback
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const rate = Number(document.getElementById('gst-select').value || 0);
  const total = subtotal + (subtotal * rate) / 100;
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);

  cart.forEach(ci => {
    const prod = products.find(p => p._id === ci._id);
    if (prod) prod.stock = Math.max(0, prod.stock - ci.qty);
  });

  if (paymentMode === 'KHATA') {
    khataEntries.unshift({
      _id: 'k-' + nextKhataId++,
      name: custName,
      phone: custPhone || '9999900000',
      date: todayLabel(),
      amount: total,
      settled: false
    });
    showToast('checkout-toast', `KHATA entry created (Demo) — ${formatINR(total)}.`);
  } else {
    transactions.unshift({
      order: custName || `${itemCount} Item(s) Order`,
      phone: custPhone || '9999900000',
      date: todayLabel(),
      mode: paymentMode,
      amount: total
    });
    showToast('checkout-toast', `CHECKED OUT (${paymentMode}) — ${formatINR(total)} recorded!`);
  }

  cart = [];
  document.getElementById('cust-name').value = '';
  document.getElementById('cust-phone').value = '';
  renderAll();
}

// ================= RENDER: INVENTORY =================
function setInvFilter(mode) {
  invFilter = mode;
  updateInvFilterButtons();
  renderInventory();
}

function updateInvFilterButtons() {
  document.querySelectorAll('[data-inv-filter]').forEach(btn => {
    btn.className = 'brutal-btn sm ' + (btn.dataset.invFilter === invFilter ? 'lime' : 'white');
  });
}

function renderInventory() {
  const tbody = document.getElementById('inventory-tbody');
  const filtered = products.filter(p => {
    if (invFilter === 'LOW') return p.stock < 5;
    if (invFilter === 'SAFE') return p.stock >= 5;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No items match this filter.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const isLow = p.stock < 5;
    return `
      <tr class="${isLow ? 'row-low' : 'row-safe'}">
        <td class="mono-num">${p.sku}</td>
        <td><strong>${p.name}</strong></td>
        <td class="mono-num">${formatINR(p.price)}</td>
        <td class="mono-num"><strong>${p.stock}</strong></td>
        <td><span class="pill ${isLow ? 'stock-low' : 'stock-safe'}">${isLow ? 'LOW < 5' : 'SAFE'}</span></td>
        <td style="text-align:right; white-space:nowrap;">
          <button type="button" class="brutal-btn sm white" onclick="adjustStock('${p._id}', -1)">-1</button>
          <button type="button" class="brutal-btn sm lime" onclick="adjustStock('${p._id}', 5)">+5</button>
          <button type="button" class="brutal-btn sm white" onclick="deleteProduct('${p._id}')" title="Delete item">×</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function adjustStock(id, delta) {
  const prod = products.find(p => p._id === id);
  if (!prod) return;
  const nextStock = Math.max(0, prod.stock + delta);

  if (isLiveMode) {
    try {
      await apiFetch(`/api/inventory/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ stock: nextStock })
      });
      await syncFromBackend();
    } catch (err) {
      showToast('inv-toast', err.message);
    }
    return;
  }

  prod.stock = nextStock;
  renderAll();
}

async function deleteProduct(id) {
  if (isLiveMode) {
    try {
      await apiFetch(`/api/inventory/${id}`, { method: 'DELETE' });
      showToast('inv-toast', 'Deleted item from backend inventory.');
      await syncFromBackend();
    } catch (err) {
      showToast('inv-toast', err.message);
    }
    return;
  }

  products = products.filter(p => p._id !== id);
  renderAll();
}

async function addProduct(e) {
  e.preventDefault();
  const name = document.getElementById('new-prod-name').value.trim();
  const catInput = document.getElementById('new-prod-cat');
  const category = (catInput && catInput.value.trim()) || 'General';
  const price = Number(document.getElementById('new-prod-price').value);
  const stock = Math.max(0, Number(document.getElementById('new-prod-stock').value));
  if (!name || price < 0) return;

  if (isLiveMode) {
    try {
      await apiFetch('/api/inventory', {
        method: 'POST',
        body: JSON.stringify({ name, price, stock, category })
      });
      e.target.reset();
      showToast('inv-toast', `Added "${name}" to backend inventory.`);
      await syncFromBackend();
    } catch (err) {
      showToast('inv-toast', err.message);
    }
    return;
  }

  const sku = 'SD-' + (100 + nextProdId);
  products.push({ _id: 'demo-' + nextProdId++, sku, name, price, stock, category });
  e.target.reset();
  showToast('inv-toast', `Added "${name}" (${sku}) to inventory.`);
  renderAll();
}

// ================= RENDER: EXPENSES =================
function renderExpenses() {
  const tbody = document.getElementById('expenses-tbody');
  if (expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No expenses recorded yet.</td></tr>';
    return;
  }
  tbody.innerHTML = expenses.map(ex => `
    <tr>
      <td><strong>${ex.title}</strong></td>
      <td><span class="pill white" style="background:var(--surface-alt);">${ex.category}</span></td>
      <td class="mono-num">${ex.date}</td>
      <td class="mono-num" style="text-align:right; font-weight:700;">-${formatINR(ex.amount)}</td>
    </tr>
  `).join('');
}

async function addExpense(e) {
  e.preventDefault();
  const description = document.getElementById('exp-title').value.trim();
  const category = document.getElementById('exp-cat').value;
  const amount = Number(document.getElementById('exp-amt').value);
  if (!description || amount <= 0) return;

  if (isLiveMode) {
    try {
      await apiFetch('/api/expenses', {
        method: 'POST',
        body: JSON.stringify({ description, amount, category })
      });
      e.target.reset();
      showToast('exp-toast', `Recorded expense "${description}".`);
      await syncFromBackend();
    } catch (err) {
      showToast('exp-toast', err.message);
    }
    return;
  }

  expenses.unshift({ _id: 'exp-' + Date.now(), title: description, category, date: todayLabel(), amount });
  e.target.reset();
  showToast('exp-toast', `Recorded expense "${description}".`);
  renderAll();
}

// ================= RENDER: KHATA =================
function renderKhata() {
  const tbody = document.getElementById('khata-tbody');
  if (khataEntries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No Khata records found.</td></tr>';
    return;
  }
  tbody.innerHTML = khataEntries.map(k => `
    <tr class="${k.settled ? 'row-safe' : 'row-low'}">
      <td><strong>${k.name}</strong></td>
      <td class="mono-num">${k.phone}</td>
      <td class="mono-num">${k.date}</td>
      <td><span class="pill ${k.settled ? 'stock-safe' : 'stock-low'}">${k.settled ? 'SETTLED' : 'PENDING'}</span></td>
      <td class="mono-num" style="text-align:right; font-weight:700;">${formatINR(k.amount)}</td>
      <td style="text-align:right;">
        ${k.settled
          ? '<span style="font-size:11px; font-weight:700;">PAID</span>'
          : `<button type="button" class="brutal-btn sm lime" onclick="settleKhata('${k._id}')">Settle Due</button>`
        }
      </td>
    </tr>
  `).join('');
}

function addKhata(e) {
  e.preventDefault();
  if (isLiveMode) {
    showToast('khata-toast', 'In Live API mode, create Khata dues from Billing (POS) → KHATA mode.');
    return;
  }
  const name = document.getElementById('khata-name').value.trim();
  const phone = document.getElementById('khata-phone').value.trim();
  const amount = Number(document.getElementById('khata-amt').value);
  if (!name || amount <= 0) return;
  khataEntries.unshift({ _id: 'k-' + nextKhataId++, name, phone, date: todayLabel(), amount, settled: false });
  e.target.reset();
  showToast('khata-toast', `Recorded ${formatINR(amount)} Udhar for ${name}.`);
  renderAll();
}

async function settleKhata(id) {
  const entry = khataEntries.find(k => k._id === id);
  if (!entry || entry.settled) return;

  if (isLiveMode) {
    try {
      await apiFetch(`/api/khata/pay/${id}`, { method: 'POST' });
      showToast('khata-toast', `Marked ${entry.name}'s due as PAID on backend.`);
      await syncFromBackend();
    } catch (err) {
      showToast('khata-toast', err.message);
    }
    return;
  }

  entry.settled = true;
  transactions.unshift({
    order: `${entry.name} (Settled)`,
    phone: entry.phone,
    date: todayLabel(),
    mode: 'KHATA',
    amount: entry.amount
  });
  showToast('khata-toast', `Settled ${formatINR(entry.amount)} from ${entry.name} into revenue.`);
  renderAll();
}

// ================= OCR SCANNER (REAL FASTAPI MICROSERVICE) =================
async function handleOcrFile(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const label = document.getElementById('ocr-file-label');
  label.textContent = `Uploading ${file.name} to OCR service (${OCR_BASE})...`;

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch(`${OCR_BASE}/api/ocr-bill`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || `OCR error (${res.status})`);

    ocrItems = (data.extracted_items || []).map(item => ({
      name: item.name,
      price: Number(item.price || 0),
      qty: Math.max(1, Number(item.quantity || 1))
    }));
    label.textContent = `Extracted ${ocrItems.length} item(s) via ${data.model || 'OCR service'}.`;
    renderOcrTable();
    document.getElementById('ocr-results-wrap').style.display = ocrItems.length ? 'block' : 'none';
  } catch (err) {
    label.textContent = `OCR backend unavailable (${err.message}). Loading sample preview.`;
    loadSampleOcr(false);
  }
}

function loadSampleOcr(updateLabel = true) {
  if (updateLabel) {
    document.getElementById('ocr-file-label').textContent = 'Loaded sample: supplier_invoice_dec.jpg';
  }
  ocrItems = [
    { name: 'Cooking Oil 1L', price: 145, qty: 12 },
    { name: 'Tea Pack 250g', price: 120, qty: 10 },
    { name: 'Atta 10kg', price: 410, qty: 8 }
  ];
  renderOcrTable();
  document.getElementById('ocr-results-wrap').style.display = 'block';
}

function renderOcrTable() {
  const tbody = document.getElementById('ocr-tbody');
  tbody.innerHTML = ocrItems.map((item, idx) => `
    <tr>
      <td><input class="brutal-input" value="${item.name}" onchange="ocrItems[${idx}].name = this.value" /></td>
      <td><input class="brutal-input mono-num" type="number" min="0" value="${item.price}" onchange="ocrItems[${idx}].price = Number(this.value)" /></td>
      <td><input class="brutal-input mono-num" type="number" min="1" value="${item.qty}" onchange="ocrItems[${idx}].qty = Number(this.value)" /></td>
    </tr>
  `).join('');
}

async function mergeOcrToInventory() {
  if (ocrItems.length === 0) return;

  if (isLiveMode) {
    try {
      for (const item of ocrItems) {
        const existing = products.find(p => p.name.toLowerCase() === item.name.toLowerCase());
        if (existing) {
          await apiFetch(`/api/inventory/${existing._id}`, {
            method: 'PUT',
            body: JSON.stringify({
              stock: existing.stock + Math.max(0, Number(item.qty) || 0),
              price: Number(item.price) > 0 ? Number(item.price) : existing.price
            })
          });
        } else {
          await apiFetch('/api/inventory', {
            method: 'POST',
            body: JSON.stringify({
              name: item.name,
              price: Math.max(0, Number(item.price) || 0),
              stock: Math.max(0, Number(item.qty) || 0),
              category: 'OCR Import'
            })
          });
        }
      }
      ocrItems = [];
      document.getElementById('ocr-results-wrap').style.display = 'none';
      showToast('ocr-toast', 'Invoice items merged into backend Inventory!');
      await syncFromBackend();
    } catch (err) {
      showToast('ocr-toast', err.message);
    }
    return;
  }

  ocrItems.forEach(item => {
    const existing = products.find(p => p.name.toLowerCase() === item.name.toLowerCase());
    if (existing) {
      existing.stock += Math.max(0, Number(item.qty) || 0);
      if (item.price > 0) existing.price = Number(item.price);
    } else {
      products.push({
        _id: 'demo-' + nextProdId,
        sku: 'SD-' + (100 + nextProdId++),
        name: item.name,
        price: Number(item.price) || 100,
        stock: Math.max(0, Number(item.qty) || 0),
        category: 'OCR Import'
      });
    }
  });
  ocrItems = [];
  document.getElementById('ocr-results-wrap').style.display = 'none';
  showToast('ocr-toast', 'Invoice items merged into Inventory successfully!');
  renderAll();
}

// ================= SHOP PROFILE (GET / PUT /api/profile) =================
function renderProfile() {
  const shopEl = document.getElementById('prof-shop');
  if (!shopEl) return;
  const u = currentUser || {};
  shopEl.value = u.shopName || '';
  document.getElementById('prof-owner').value = u.ownerName || '';
  document.getElementById('prof-phone').value = u.phone || '';
  document.getElementById('prof-gstin').value = u.gstin || '';
  document.getElementById('prof-address').value = u.address || '';
}

async function saveProfile(e) {
  e.preventDefault();
  const payload = {
    shopName: document.getElementById('prof-shop').value.trim(),
    ownerName: document.getElementById('prof-owner').value.trim(),
    phone: document.getElementById('prof-phone').value.trim(),
    gstin: document.getElementById('prof-gstin').value.trim().toUpperCase(),
    address: document.getElementById('prof-address').value.trim()
  };

  if (isLiveMode) {
    try {
      const updated = await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      currentUser = updated;
      localStorage.setItem('sd_user', JSON.stringify(updated));
      updateModeBadge();
      showToast('profile-toast', 'Shop profile saved to backend!');
    } catch (err) {
      showToast('profile-toast', err.message);
    }
    return;
  }

  currentUser = { ...(currentUser || {}), ...payload };
  localStorage.setItem('sd_user', JSON.stringify(currentUser));
  updateModeBadge();
  showToast('profile-toast', 'Shop profile updated locally (Demo Mode).');
}

// ================= INIT =================
function renderAll() {
  renderAlerts();
  renderKPIs();
  renderLedger();
  renderCatalog();
  renderCart();
  renderInventory();
  renderExpenses();
  renderKhata();
  renderProfile();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.menu-anchor')) closeNavMenu();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAuthModal();
    closeNavMenu();
  }
});

updateModeBadge();
if (authToken) {
  syncFromBackend();
} else {
  renderAll();
}
