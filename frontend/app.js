// ================= STATE =================
    const products = [
      { id: 1, sku: 'SD-101', name: 'Rice 5kg', price: 450, stock: 24 },
      { id: 2, sku: 'SD-102', name: 'Cooking Oil 1L', price: 145, stock: 3 },
      { id: 3, sku: 'SD-103', name: 'Sugar 1kg', price: 44, stock: 40 },
      { id: 4, sku: 'SD-104', name: 'Tea Pack 250g', price: 120, stock: 4 }
    ];

    const transactions = [
      { order: '3 Item(s) Order', phone: '9876543210', date: '23 Dec 2026', mode: 'CASH', amount: 639 },
      { order: 'Ramesh Verma', phone: '9830011223', date: '22 Dec 2026', mode: 'UPI', amount: 1450 },
      { order: 'Anil Traders (Settled)', phone: '9123456789', date: '22 Dec 2026', mode: 'KHATA', amount: 2200 },
      { order: '5 Item(s) Order', phone: '9000123456', date: '21 Dec 2026', mode: 'UPI', amount: 920 }
    ];

    const expenses = [
      { title: 'Shop Rent (Dec)', category: 'Rent', date: '05 Dec 2026', amount: 8500 },
      { title: 'Electricity Bill', category: 'Utilities', date: '12 Dec 2026', amount: 2150 },
      { title: 'Wholesale Delivery', category: 'Transport', date: '18 Dec 2026', amount: 1750 }
    ];

    const khataEntries = [
      { id: 1, name: 'Mahesh Kumar', phone: '9820011001', date: '15 Dec 2026', amount: 1250, settled: false },
      { id: 2, name: 'Priya Sharma', phone: '9711223344', date: '19 Dec 2026', amount: 780, settled: false },
      { id: 3, name: 'Anil Traders', phone: '9123456789', date: '10 Dec 2026', amount: 2200, settled: true }
    ];

    let ocrItems = [];
    let currentLang = 'en';
    let paymentMode = 'CASH';
    let ledgerFilter = 'ALL';
    let invFilter = 'ALL';
    let authMode = 'login';
    let cart = [{ id: 1, name: 'Rice 5kg', price: 450, qty: 1 }];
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
        ocrTitle: 'OCR_INVOICE_SCANNER.SYS'
      },
      hi: {
        portalTitle: 'व्यापारी पोर्टल',
        navReports: 'वित्तीय रिपोर्ट',
        navBilling: 'बिलिंग (POS)',
        navInventory: 'इन्वेंट्री (स्टॉक)',
        navExpenses: 'खर्च ट्रैकर',
        navKhata: 'खाता / उधार',
        navOcr: 'ओसीआर स्कैनर',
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
        ocrTitle: 'ओसीआर इनवॉइस स्कैनर'
      }
    };

    // ================= HELPERS =================
    function formatINR(num) {
      return '₹' + Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function todayLabel() {
      return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function showToast(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      setTimeout(() => el.classList.remove('show'), 3200);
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

    // ================= AUTH MODAL =================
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
      document.getElementById('auth-modal-title').textContent = isSignup ? 'ACCOUNT // SIGN UP' : 'ACCOUNT // LOGIN';
      document.getElementById('signup-store-wrap').style.display = isSignup ? 'block' : 'none';
      document.getElementById('auth-submit-btn').textContent = isSignup ? 'Create Account →' : 'Login to Portal →';

      const loginTab = document.getElementById('tab-login');
      const signupTab = document.getElementById('tab-signup');
      loginTab.className = 'brutal-btn ' + (isSignup ? 'white' : 'lime');
      signupTab.className = 'brutal-btn ' + (isSignup ? 'lime' : 'white');
      loginTab.style.justifyContent = 'center';
      signupTab.style.justifyContent = 'center';
    }

    function submitAuth(e) {
      e.preventDefault();
      const email = document.getElementById('auth-email').value.trim();
      const store = document.getElementById('auth-store').value.trim();
      const displayName = store || (email.split('@')[0] || 'Merchant');
      document.getElementById('store-name-label').textContent = displayName.toUpperCase();
      document.getElementById('auth-btn').textContent = displayName;
      showToast('auth-toast', authMode === 'signup' ? 'Account created! Redirecting...' : 'Signed in successfully!');
      setTimeout(() => {
        closeAuthModal();
        switchView('reports');
      }, 600);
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

      container.innerHTML = ordered.map(p => `
        <div class="alert-item ${p.isLow ? 'low' : 'safe'}">
          <span><strong>${p.name}</strong></span>
          <span class="alert-badge mono-num">${p.stock} ${p.isLow ? 'LOW' : 'SAFE'}</span>
        </div>
      `).join('');
    }

    // ================= RENDER: REPORTS & KPIS =================
    function renderKPIs() {
      const revenue = transactions.reduce((s, t) => s + t.amount, 0);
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
        const active = btn.dataset.ledgerFilter === mode;
        btn.className = 'brutal-btn sm ' + (active ? 'lime' : 'white');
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
            <button type="button" class="brutal-btn lime" style="justify-content:center; padding:6px 10px;" ${p.stock <= 0 ? 'disabled' : ''} onclick="addToCart(${p.id})">
              ${p.stock <= 0 ? 'OUT' : '+ ADD'}
            </button>
          </div>
        `;
      }).join('');
    }

    function addToCart(id) {
      const prod = products.find(p => p.id === id);
      if (!prod || prod.stock <= 0) return;
      const existing = cart.find(c => c.id === id);
      if (existing) {
        if (existing.qty >= prod.stock) {
          showToast('checkout-toast', `Only ${prod.stock} unit(s) of ${prod.name} available.`);
          return;
        }
        existing.qty += 1;
      } else {
        cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
      }
      renderCart();
    }

    function changeQty(id, delta) {
      const item = cart.find(c => c.id === id);
      const prod = products.find(p => p.id === id);
      if (!item) return;
      const nextQty = item.qty + delta;
      if (delta > 0 && prod && nextQty > prod.stock) {
        showToast('checkout-toast', `Max stock reached for ${prod.name}.`);
        return;
      }
      item.qty = nextQty;
      if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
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
              <button type="button" class="qty-btn" onclick="changeQty(${c.id}, -1)">-</button>
              <span class="mono-num" style="min-width:18px; text-align:center;">${c.qty}</span>
              <button type="button" class="qty-btn" onclick="changeQty(${c.id}, 1)">+</button>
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

    function completeCheckout() {
      if (cart.length === 0) {
        showToast('checkout-toast', 'Add at least one item before checkout.');
        return;
      }

      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const rate = Number(document.getElementById('gst-select').value || 0);
      const total = subtotal + (subtotal * rate) / 100;
      const itemCount = cart.reduce((s, i) => s + i.qty, 0);
      const custName = document.getElementById('cust-name').value.trim();
      const custPhone = document.getElementById('cust-phone').value.trim() || '9999900000';

      // Deduct stock
      cart.forEach(ci => {
        const prod = products.find(p => p.id === ci.id);
        if (prod) prod.stock = Math.max(0, prod.stock - ci.qty);
      });

      if (paymentMode === 'KHATA') {
        khataEntries.unshift({
          id: nextKhataId++,
          name: custName || `${itemCount} Item(s) Udhar`,
          phone: custPhone,
          date: todayLabel(),
          amount: total,
          settled: false
        });
        showToast('checkout-toast', `KHATA entry created — ${formatINR(total)} added to Udhar.`);
      } else {
        transactions.unshift({
          order: custName || `${itemCount} Item(s) Order`,
          phone: custPhone,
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
        const active = btn.dataset.invFilter === invFilter;
        btn.className = 'brutal-btn sm ' + (active ? 'lime' : 'white');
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
              <button type="button" class="brutal-btn sm white" onclick="adjustStock(${p.id}, -1)">-1</button>
              <button type="button" class="brutal-btn sm lime" onclick="adjustStock(${p.id}, 5)">+5</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    function adjustStock(id, delta) {
      const prod = products.find(p => p.id === id);
      if (!prod) return;
      prod.stock = Math.max(0, prod.stock + delta);
      renderAll();
    }

    function addProduct(e) {
      e.preventDefault();
      const name = document.getElementById('new-prod-name').value.trim();
      const price = Number(document.getElementById('new-prod-price').value);
      const stock = Math.max(0, Number(document.getElementById('new-prod-stock').value));
      if (!name || price <= 0) return;
      const sku = 'SD-' + (100 + nextProdId);
      products.push({ id: nextProdId++, sku, name, price, stock });
      e.target.reset();
      showToast('inv-toast', `Added "${name}" (${sku}) to inventory.`);
      renderAll();
    }

    // ================= RENDER: EXPENSES =================
    function renderExpenses() {
      const tbody = document.getElementById('expenses-tbody');
      tbody.innerHTML = expenses.map(ex => `
        <tr>
          <td><strong>${ex.title}</strong></td>
          <td><span class="pill white" style="background:var(--surface-alt);">${ex.category}</span></td>
          <td class="mono-num">${ex.date}</td>
          <td class="mono-num" style="text-align:right; font-weight:700;">-${formatINR(ex.amount)}</td>
        </tr>
      `).join('');
    }

    function addExpense(e) {
      e.preventDefault();
      const title = document.getElementById('exp-title').value.trim();
      const category = document.getElementById('exp-cat').value;
      const amount = Number(document.getElementById('exp-amt').value);
      if (!title || amount <= 0) return;
      expenses.unshift({ title, category, date: todayLabel(), amount });
      e.target.reset();
      renderAll();
    }

    // ================= RENDER: KHATA =================
    function renderKhata() {
      const tbody = document.getElementById('khata-tbody');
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
              : `<button type="button" class="brutal-btn sm lime" onclick="settleKhata(${k.id})">Settle Due</button>`
            }
          </td>
        </tr>
      `).join('');
    }

    function addKhata(e) {
      e.preventDefault();
      const name = document.getElementById('khata-name').value.trim();
      const phone = document.getElementById('khata-phone').value.trim();
      const amount = Number(document.getElementById('khata-amt').value);
      if (!name || amount <= 0) return;
      khataEntries.unshift({ id: nextKhataId++, name, phone, date: todayLabel(), amount, settled: false });
      e.target.reset();
      showToast('khata-toast', `Recorded ${formatINR(amount)} Udhar for ${name}.`);
      renderAll();
    }

    function settleKhata(id) {
      const entry = khataEntries.find(k => k.id === id);
      if (!entry || entry.settled) return;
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

    // ================= OCR SCANNER =================
    function handleOcrFile(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById('ocr-file-label').textContent = `Loaded: ${file.name} — ready to review.`;
      loadSampleOcr(false);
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
          <td><input class="brutal-input mono-num" type="number" min="1" value="${item.price}" onchange="ocrItems[${idx}].price = Number(this.value)" /></td>
          <td><input class="brutal-input mono-num" type="number" min="1" value="${item.qty}" onchange="ocrItems[${idx}].qty = Number(this.value)" /></td>
        </tr>
      `).join('');
    }

    function mergeOcrToInventory() {
      if (ocrItems.length === 0) return;
      ocrItems.forEach(item => {
        const existing = products.find(p => p.name.toLowerCase() === item.name.toLowerCase());
        if (existing) {
          existing.stock += Math.max(0, Number(item.qty) || 0);
          if (item.price > 0) existing.price = Number(item.price);
        } else {
          products.push({
            id: nextProdId++,
            sku: 'SD-' + (100 + nextProdId),
            name: item.name,
            price: Number(item.price) || 100,
            stock: Math.max(0, Number(item.qty) || 0)
          });
        }
      });
      ocrItems = [];
      document.getElementById('ocr-results-wrap').style.display = 'none';
      showToast('ocr-toast', 'Invoice items merged into Inventory successfully!');
      renderAll();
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

    renderAll();
