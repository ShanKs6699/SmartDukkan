import React, { useState, useEffect, useCallback, useRef } from 'react';
import Landing from './Landing.jsx';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';

const AUTH_API_URL =
  import.meta?.env?.VITE_API_URL ||
  process.env.REACT_APP_API_URL ||
  'http://localhost:5000';

const OCR_API_URL =
  import.meta?.env?.VITE_OCR_URL ||
  process.env.REACT_APP_OCR_URL ||
  'http://localhost:8001';

// ================= VIEWPORT HOOK =================
function useIsMobile(maxWidth = 640) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= maxWidth : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const update = () => setIsMobile(mq.matches);
    update();

    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, [maxWidth]);

  return isMobile;
}

// ================= THEMES =================
const themes = {
  dark: {
    bg: '#0f172a',
    headerBg: '#1e293b',
    cardBg: '#1e293b',
    text: '#f8fafc',
    subText: '#94a3b8',
    border: '#334155',
    inputBg: '#0f172a'
  },
  light: {
    bg: '#f1f5f9',
    headerBg: '#ffffff',
    cardBg: '#ffffff',
    text: '#0f172a',
    subText: '#64748b',
    border: '#cbd5e1',
    inputBg: '#f8fafc'
  }
};

// ================= TRANSLATIONS =================
const translations = {
  en: {
    title: 'Merchant Portal',
    ownerSub: 'Owner: Admin',
    reports: 'Financial Reports',
    billing: 'Billing (POS)',
    inventory: 'Inventory (Stock)',
    expenses: 'Expense Tracker',
    khata: 'Khata / Credit',
    ocrTab: 'OCR Scanner',
    profile: 'Shop Profile',
    light: '☀️ Light',
    dark: '🌙 Dark',
    logout: 'Logout',
    addProduct: 'Add New Product',
    productName: 'Product Name *',
    productNamePlaceholder: 'e.g. Rice 5kg',
    sellingPrice: 'Selling Price (₹) *',
    pricePlaceholder: '450',
    initialStock: 'Initial Stock Quantity *',
    stockPlaceholder: '20',
    saveItem: 'Save Item',
    itemAddedSuccess: 'Item successfully added!',
    stockManagement: 'Inventory Stock Management',
    tableProdName: 'Product Name',
    tablePrice: 'Price',
    tableStockInput: 'Total Stock Input',
    updateBtn: 'Update',
    noStock: 'No stock available.',
    lowStockWarning: '⚠️ Low Stock (< 5)',
    searchLabel: 'Live Autocomplete Search',
    searchPlaceholder: 'Type to search product name...',
    noMatch: 'No matching products found',
    addBtn: '+ Add',
    activeCart: 'Active Cart Items',
    noCart: 'No items added yet.',
    billSummary: 'Bill Summary & GST',
    subtotal: 'Subtotal:',
    gstRate: 'GST Rate:',
    gst0: '0% GST',
    gst5: '5% GST (CGST 2.5% + SGST 2.5%)',
    gst12: '12% GST (CGST 6% + SGST 6%)',
    gst18: '18% GST (CGST 9% + SGST 9%)',
    totalTax: 'Total Tax (GST Amount):',
    grandTotal: 'Grand Total:',
    customerName: 'Customer Name',
    customerNamePlaceholder: 'John Doe',
    customerPhone: 'Customer Phone Number * (10 Digits)',
    phonePlaceholder: '9876543210',
    checkoutMode: 'Checkout Mode',
    cashMode: 'Cash Payment',
    upiMode: 'UPI / Digital QR Payment',
    khataMode: 'Khata / Credit (Udhar)',
    completeCheckout: 'Complete Checkout',
    checkoutSuccessKhata: 'Checked out to Khata successfully! Revenue & ledger update after payment.',
    checkoutSuccessCash: 'Bill processed, stock deducted, & added to ledger!',
    phoneError: 'Phone number must be exactly 10 digits.',
    cartError: 'Please add items to the bill cart.',
    digitalPaymentBox: '📱 Scan & Pay via UPI',
    scanInstruction: 'Scan this QR code using GPay, PhonePe, or Paytm to pay:',
    ocrTitle: 'Smart Document OCR',
    ocrDesc: 'Upload bills, invoices, or receipts to review items and merge stock into inventory.',
    ocrUploadBtn: 'Upload Document',
    ocrProcessing: 'Processing Document...',
    ocrSuccess: 'Data extracted successfully!',
    ocrReviewTitle: 'Review Extracted Items (Merge into Inventory)',
    ocrSelectAll: 'Select All',
    ocrClearAll: 'Clear All',
    ocrMergeBtn: 'Merge Selected into Inventory',
    ocrMerging: 'Merging Stock...',
    ocrShowJson: 'Show Raw JSON',
    ocrHideJson: 'Hide Raw JSON',
    expenseTitle: 'Expense Tracker',
    descLabel: 'Description *',
    descPlaceholder: 'e.g. Electricity Bill',
    amountLabel: 'Amount (₹) *',
    amountPlaceholder: '1500',
    categoryLabel: 'Category',
    catUtilities: 'Utilities',
    catSupply: 'Supplies',
    catMisc: 'Miscellaneous',
    addExpenseBtn: 'Add Expense',
    recentExpenses: 'Recent Expenses',
    totalExpenses: 'Total Expenses',
    noExpenses: 'No expenses recorded yet.',
    expenseSuccess: 'Expense added successfully!',
    khataTitle: 'Customer Khata / Credit Ledger',
    noKhata: 'No active credit dues.',
    markPaid: 'Mark as Paid',
    ledgerMetrics: 'Financial Reports & Ledger Metrics',
    totalRevenue: 'Total Revenue (Cash + UPI + Paid Khata)',
    netBalance: 'Net Balance (Revenue - Expenses)',
    totalInventoryCost: 'Total Stock Value',
    recentLedger: 'Recent Transactions Ledger',
    noTransactions: 'No transactions recorded yet.',
    profileTitle: 'Shop Profile Settings',
    shopNameLabel: 'Shop Name *',
    ownerNameLabel: 'Owner Name *',
    phoneNumLabelProfile: 'Phone Number * (10 Digits)',
    addressLabel: 'Shop Address *',
    gstinLabel: 'GSTIN *',
    saveProfile: 'Save Profile Changes',
    addressGstinRequired: 'Address and GSTIN are required fields.',
    profileSuccess: 'Profile updated successfully!'
  },
  hi: {
    title: 'व्यापारी पोर्टल',
    ownerSub: 'मालिक: एडमिन',
    reports: 'वित्तीय रिपोर्ट',
    billing: 'बिलिंग (POS)',
    inventory: 'इन्वेंट्री (स्टॉक)',
    expenses: 'खर्च ट्रैकर',
    khata: 'खाता / उधार',
    ocrTab: 'ओसीआर स्कैनर',
    profile: 'दुकान प्रोफ़ाइल',
    light: '☀️ लाइट',
    dark: '🌙 डार्क',
    logout: 'लॉग आउट',
    addProduct: 'नया उत्पाद जोड़ें',
    productName: 'उत्पाद का नाम *',
    productNamePlaceholder: 'उदा. चावल 5kg',
    sellingPrice: 'बिक्री मूल्य (₹) *',
    pricePlaceholder: '450',
    initialStock: 'प्रारंभिक स्टॉक मात्रा *',
    stockPlaceholder: '20',
    saveItem: 'आइटम सहेजें',
    itemAddedSuccess: 'उत्पाद सफलतापूर्वक जोड़ा गया!',
    stockManagement: 'इन्वेंट्री स्टॉक प्रबंधन',
    tableProdName: 'उत्पाद का नाम',
    tablePrice: 'मूल्य',
    tableStockInput: 'कुल स्टॉक इनपुट',
    updateBtn: 'अपडेट करें',
    noStock: 'कोई स्टॉक उपलब्ध नहीं है।',
    lowStockWarning: '⚠️ कम स्टॉक (< 5)',
    searchLabel: 'लाइव ऑटो कम्प्लीट खोज',
    searchPlaceholder: 'उत्पाद का नाम खोजें...',
    noMatch: 'कोई मेल खाता उत्पाद नहीं मिला',
    addBtn: '+ जोड़ें',
    activeCart: 'सक्रिय कार्ट आइटम',
    noCart: 'अभी तक कोई आइटम नहीं जोड़ा गया है।',
    billSummary: 'बिल सारांश और जीएसटी',
    subtotal: 'उप-योग:',
    gstRate: 'जीएसटी दर:',
    gst0: '0% जीएसटी',
    gst5: '5% जीएसटी',
    gst12: '12% जीएसटी',
    gst18: '18% जीएसटी',
    totalTax: 'कुल कर (जीएसटी राशि):',
    grandTotal: 'कुल योग:',
    customerName: 'ग्राहक का नाम',
    customerNamePlaceholder: 'राहुल कुमार',
    customerPhone: 'ग्राहक का फोन नंबर * (10 अंक)',
    phonePlaceholder: '9876543210',
    checkoutMode: 'चेकआउट मोड',
    cashMode: 'नकद भुगतान',
    upiMode: 'UPI / डिजिटल QR भुगतान',
    khataMode: 'खाता / उधार',
    completeCheckout: 'चेकआउट पूरा करें',
    checkoutSuccessKhata: 'खाता में दर्ज हो गया! भुगतान के बाद आय और बहीखाता में दिखेगा।',
    checkoutSuccessCash: 'बिल प्रोसेस हो गया और बहीखाता में जुड़ गया!',
    phoneError: 'फोन नंबर ठीक 10 अंकों का होना चाहिए।',
    cartError: 'कृपया बिल कार्ट में आइटम जोड़ें।',
    digitalPaymentBox: '📱 UPI से स्कैन और भुगतान करें',
    scanInstruction: 'भुगतान करने के लिए GPay, PhonePe या Paytm से इस QR को स्कैन करें:',
    ocrTitle: 'स्मार्ट दस्तावेज़ ओसीआर',
    ocrDesc: 'बिल या इनवॉइस अपलोड करके आइटम जांचें और मौजूदा इन्वेंट्री में स्टॉक मर्ज करें।',
    ocrUploadBtn: 'दस्तावेज़ अपलोड करें',
    ocrProcessing: 'दस्तावेज़ प्रोसेस हो रहा है...',
    ocrSuccess: 'डेटा सफलतापूर्वक निकाला गया!',
    ocrReviewTitle: 'निकाले गए आइटम जांचें (इन्वेंट्री में मर्ज करें)',
    ocrSelectAll: 'सभी चुनें',
    ocrClearAll: 'सभी हटाएं',
    ocrMergeBtn: 'चुने हुए आइटम इन्वेंट्री में मर्ज करें',
    ocrMerging: 'स्टॉक मर्ज हो रहा है...',
    ocrShowJson: 'Raw JSON देखें',
    ocrHideJson: 'Raw JSON छुपाएं',
    expenseTitle: 'खर्च ट्रैकर',
    descLabel: 'विवरण *',
    descPlaceholder: 'उदा. बिजली का बिल',
    amountLabel: 'राशि (₹) *',
    amountPlaceholder: '1500',
    categoryLabel: 'श्रेणी',
    catUtilities: 'यूटिलिटीज़',
    catSupply: 'आपूर्ति',
    catMisc: 'विविध',
    addExpenseBtn: 'खर्च जोड़ें',
    recentExpenses: 'हाल के खर्चे',
    totalExpenses: 'कुल खर्चे',
    noExpenses: 'अभी तक कोई खर्च दर्ज नहीं किया गया है।',
    expenseSuccess: 'खर्च सफलतापूर्वक जोड़ा गया!',
    khataTitle: 'ग्राहक खाता / उधार बही',
    noKhata: 'कोई सक्रिय उधार बकाया नहीं है।',
    markPaid: 'भुगतान हो गया चिह्नित करें',
    ledgerMetrics: 'वित्तीय रिपोर्ट और बहीखाता मेट्रिक्स',
    totalRevenue: 'कुल आय (नकद + UPI + भुगतान खाता)',
    netBalance: 'शुद्ध शेष (आय - खर्चे)',
    totalInventoryCost: 'कुल स्टॉक मूल्य',
    recentLedger: 'हाल के लेन-देन का बहीखाता',
    noTransactions: 'अभी तक कोई लेन-देन दर्ज नहीं किया गया है।',
    profileTitle: 'दुकान प्रोफ़ाइल सेटिंग्स',
    shopNameLabel: 'दुकान का नाम *',
    ownerNameLabel: 'मालिक का नाम *',
    phoneNumLabelProfile: 'फ़ोन नंबर * (10 अंक)',
    addressLabel: 'दुकान का पता *',
    gstinLabel: 'जीएसटी आईएन (GSTIN) *',
    saveProfile: 'प्रोफ़ाइल परिवर्तन सहेजें',
    addressGstinRequired: 'पता और जीएसटी (GSTIN) आवश्यक क्षेत्र हैं।',
    profileSuccess: 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!'
  }
};

export default function App() {
  const isMobile = useIsMobile(640);
  const [currentView, setCurrentView] = useState('landing');
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [activeTab, setActiveTab] = useState('reports');
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('dark');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const dashboardAbortRef = useRef(null);
  const logoutLockRef = useRef(false);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('smartdukaan_profile');
      return saved
        ? JSON.parse(saved)
        : {
            shopName: 'SmartDukaan',
            ownerName: 'Admin',
            phone: '9876543210',
            address: '14/2 Park Street',
            gstin: '19AABCT1332L1ZS'
          };
    } catch {
      return {
        shopName: 'SmartDukaan',
        ownerName: 'Admin',
        phone: '9876543210',
        address: '14/2 Park Street',
        gstin: '19AABCT1332L1ZS'
      };
    }
  });

  const [inventory, setInventory] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [report, setReport] = useState({ totalRevenue: 0.0 });
  const [khataList, setKhataList] = useState([]);

  const currentTheme = themes[theme];
  const t = translations[lang];

  const handleLogout = useCallback(() => {
    if (logoutLockRef.current) return;
    logoutLockRef.current = true;
    setIsLoggingOut(true);

    try {
      if (dashboardAbortRef.current) {
        dashboardAbortRef.current.abort();
        dashboardAbortRef.current = null;
      }

      localStorage.removeItem('token');
      localStorage.removeItem('smartdukaan_profile');
      setToken(null);
      setInventory([]);
      setTransactions([]);
      setExpenses([]);
      setKhataList([]);
      setReport({ totalRevenue: 0.0 });
      setActiveTab('reports');
      setCurrentView('landing');
    } finally {
      logoutLockRef.current = false;
      setIsLoggingOut(false);
    }
  }, []);

  const refreshKhata = useCallback(async (authTok = token, signal) => {
    if (!authTok) return;
    const res = await fetch(`${AUTH_API_URL}/api/khata`, {
      headers: { Authorization: `Bearer ${authTok}` },
      signal
    });
    if (res.ok) {
      const khataData = await res.json();
      setKhataList(
        khataData.map((k) => ({
          ...k,
          phoneNumber: k.phone || k.phoneNumber || '',
          amount: k.dueAmount ?? k.amount ?? 0
        }))
      );
    }
  }, [token]);

  const refreshLedger = useCallback(async (authTok = token, signal) => {
    if (!authTok) return;
    const headers = { Authorization: `Bearer ${authTok}` };
    const [txRes, paidKhataRes] = await Promise.all([
      fetch(`${AUTH_API_URL}/api/transactions`, { headers, signal }),
      fetch(`${AUTH_API_URL}/api/khata/paid`, { headers, signal })
    ]);

    let cashUpiSum = 0;
    let paidKhataSum = 0;
    const ledgerRows = [];

    if (txRes.ok) {
      const txData = await txRes.json();
      for (const tx of txData) {
        const amt = Number(tx.totalAmount ?? 0);
        if (tx.paymentMethod === 'CASH' || tx.paymentMethod === 'UPI') {
          cashUpiSum += amt;
          ledgerRows.push({
            id: tx._id || tx.id,
            store: `${tx.items?.length || 0} Item(s) Order`,
            phoneNumber: 'Saved Record',
            date: tx.date,
            type: tx.paymentMethod,
            displayAmount: `+₹${amt.toFixed(2)}`,
            numericAmount: amt
          });
        }
      }
    }

    if (paidKhataRes.ok) {
      const paidData = await paidKhataRes.json();
      for (const k of paidData) {
        const amt = Number(k.dueAmount ?? k.amount ?? 0);
        paidKhataSum += amt;
        ledgerRows.push({
          id: `khata-paid-${k._id || k.id}`,
          store: `${k.customerName} (Khata Settled)`,
          phoneNumber: k.phone || 'Saved Record',
          date: k.date,
          type: 'KHATA',
          displayAmount: `+₹${amt.toFixed(2)}`,
          numericAmount: amt
        });
      }
    }

    ledgerRows.sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(ledgerRows);
    setReport({ totalRevenue: cashUpiSum + paidKhataSum });
  }, [token]);

  useEffect(() => {
    if (!token) return;
    setCurrentView((prev) => (prev === 'landing' ? 'dashboard' : prev));

    const controller = new AbortController();
    dashboardAbortRef.current = controller;

    const loadDashboardData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [invRes, khataRes, expRes, profRes] = await Promise.all([
          fetch(`${AUTH_API_URL}/api/inventory`, { headers, signal: controller.signal }),
          fetch(`${AUTH_API_URL}/api/khata`, { headers, signal: controller.signal }),
          fetch(`${AUTH_API_URL}/api/expenses`, { headers, signal: controller.signal }),
          fetch(`${AUTH_API_URL}/api/profile`, { headers, signal: controller.signal })
        ]);

        if (controller.signal.aborted) return;

        if (
          invRes.status === 401 ||
          invRes.status === 403 ||
          khataRes.status === 401 ||
          khataRes.status === 403
        ) {
          handleLogout();
          return;
        }

        if (invRes.ok) {
          const invData = await invRes.json();
          if (controller.signal.aborted) return;
          setInventory(invData.map((item) => ({ ...item, id: item._id || item.id })));
        }

        if (khataRes.ok) {
          const khataData = await khataRes.json();
          if (controller.signal.aborted) return;
          setKhataList(
            khataData.map((k) => ({
              ...k,
              phoneNumber: k.phone || k.phoneNumber || '',
              amount: k.dueAmount ?? k.amount ?? 0
            }))
          );
        }

        if (expRes.ok) {
          const expData = await expRes.json();
          if (controller.signal.aborted) return;
          setExpenses(expData.map((exp) => ({ ...exp, id: exp._id || exp.id })));
        }

        await refreshLedger(token, controller.signal);
        if (controller.signal.aborted) return;

        if (profRes.ok) {
          const profData = await profRes.json();
          if (controller.signal.aborted) return;
          setProfile((prev) => {
            const merged = { ...prev, ...profData };
            localStorage.setItem('smartdukaan_profile', JSON.stringify(merged));
            return merged;
          });
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        console.error('Failed to load initial dashboard data:', err);
      }
    };

    loadDashboardData();

    return () => {
      controller.abort();
      if (dashboardAbortRef.current === controller) {
        dashboardAbortRef.current = null;
      }
    };
  }, [token, refreshLedger, handleLogout]);

  const totalExpensesSum = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
  const netBalanceVal = report.totalRevenue - totalExpensesSum;

  if (currentView === 'landing' && !token) {
    return (
      <Landing
        onNavigateLogin={() => setCurrentView('login')}
        onNavigateSignup={() => setCurrentView('signup')}
      />
    );
  }

  if (currentView === 'login') {
    return (
      <LoginView
        isMobile={isMobile}
        onLoginSuccess={(tok, userData) => {
          localStorage.setItem('token', tok);
          setToken(tok);
          if (userData) {
            setProfile((prev) => {
              const merged = { ...prev, ...userData };
              localStorage.setItem('smartdukaan_profile', JSON.stringify(merged));
              return merged;
            });
          }
          setActiveTab('reports');
          setCurrentView('dashboard');
        }}
        onSwitchToSignup={() => setCurrentView('signup')}
        onBack={() => setCurrentView('landing')}
      />
    );
  }

  if (currentView === 'signup') {
    return (
      <SignupView
        isMobile={isMobile}
        onSignupSuccess={() => setCurrentView('login')}
        onSwitchToLogin={() => setCurrentView('login')}
        onBack={() => setCurrentView('landing')}
      />
    );
  }

  return (
    <div style={{ ...styles.appContainer, background: currentTheme.bg, color: currentTheme.text }}>
      <header
        style={{
          ...styles.header,
          background: currentTheme.headerBg,
          borderColor: currentTheme.border,
          padding: isMobile ? '12px 14px' : '15px 30px',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          gap: isMobile ? '10px' : '15px'
        }}
      >
        <div
          style={{
            ...styles.headerLeft,
            flexWrap: 'wrap',
            gap: isMobile ? '10px' : '15px'
          }}
        >
          <button
            onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
            style={{
              ...styles.hindiBtn,
              padding: isMobile ? '8px 12px' : '10px 18px',
              fontSize: isMobile ? '13px' : '14px'
            }}
          >
            {lang === 'en' ? '🇮🇳 हिंदी (Hindi)' : '🇬🇧 English'}
          </button>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 style={{ ...styles.dashboardTitle, fontSize: isMobile ? '17px' : '20px' }}>
              {profile.shopName} ({t.title})
            </h1>
            <p style={{ ...styles.dashboardSub, wordBreak: 'break-word' }}>
              {t.ownerSub}: {profile.ownerName} | Ph: {profile.phone}
            </p>
          </div>
        </div>

        <div
          style={{
            ...styles.navMenu,
            flexWrap: isMobile ? 'nowrap' : 'wrap',
            overflowX: isMobile ? 'auto' : 'visible',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: isMobile ? '4px' : 0,
            gap: isMobile ? '8px' : '12px'
          }}
        >
          <button onClick={() => setActiveTab('reports')} style={styles.navLink(activeTab === 'reports', currentTheme, isMobile)}>{t.reports}</button>
          <button onClick={() => setActiveTab('billing')} style={styles.navLink(activeTab === 'billing', currentTheme, isMobile)}>{t.billing}</button>
          <button onClick={() => setActiveTab('inventory')} style={styles.navLink(activeTab === 'inventory', currentTheme, isMobile)}>{t.inventory}</button>
          <button onClick={() => setActiveTab('expenses')} style={styles.navLink(activeTab === 'expenses', currentTheme, isMobile)}>{t.expenses}</button>
          <button onClick={() => setActiveTab('khata')} style={styles.navLink(activeTab === 'khata', currentTheme, isMobile)}>{t.khata}</button>
          <button onClick={() => setActiveTab('ocr')} style={styles.navLink(activeTab === 'ocr', currentTheme, isMobile)}>{t.ocrTab}</button>
          <button onClick={() => setActiveTab('profile')} style={styles.navLink(activeTab === 'profile', currentTheme, isMobile)}>{t.profile}</button>

          <button
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            style={{ ...styles.themeToggleBtn, flexShrink: 0 }}
          >
            {theme === 'dark' ? t.light : t.dark}
          </button>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            style={{ ...styles.logoutBtn, flexShrink: 0, opacity: isLoggingOut ? 0.7 : 1 }}
          >
            {isLoggingOut ? 'Logging out...' : t.logout}
          </button>
        </div>
      </header>

      <main
        style={{
          ...styles.mainContent,
          margin: isMobile ? '16px auto' : '30px auto',
          padding: isMobile ? '0 12px' : '0 20px'
        }}
      >
        {activeTab === 'reports' && (
          <ReportsView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            inventory={inventory}
            transactions={transactions}
            report={report}
            totalExpenses={totalExpensesSum}
            netBalance={netBalanceVal}
          />
        )}
        {activeTab === 'inventory' && (
          <InventoryView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            inventory={inventory}
            setInventory={setInventory}
            token={token}
          />
        )}
        {activeTab === 'billing' && (
          <BillingView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            inventory={inventory}
            setInventory={setInventory}
            refreshLedger={() => refreshLedger(token)}
            refreshKhata={() => refreshKhata(token)}
            token={token}
          />
        )}
        {activeTab === 'expenses' && (
          <ExpensesView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            expenses={expenses}
            setExpenses={setExpenses}
            token={token}
          />
        )}
        {activeTab === 'khata' && (
          <KhataView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            khataList={khataList}
            setKhataList={setKhataList}
            refreshLedger={() => refreshLedger(token)}
            token={token}
          />
        )}
        {activeTab === 'ocr' && (
          <OcrView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            inventory={inventory}
            setInventory={setInventory}
            token={token}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileView
            t={t}
            theme={currentTheme}
            isMobile={isMobile}
            profile={profile}
            token={token}
            setProfile={(nextProfile) => {
              setProfile(nextProfile);
              localStorage.setItem('smartdukaan_profile', JSON.stringify(nextProfile));
            }}
          />
        )}
      </main>
    </div>
  );
}

/* ================= STANDALONE OCR VIEW ================= */

function OcrView({ t, theme, isMobile, inventory, setInventory, token }) {
  const [loading, setLoading] = useState(false);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState(null);
  const [mergeMsg, setMergeMsg] = useState(null);
  const [successData, setSuccessData] = useState(null);
  const [rows, setRows] = useState([]);
  const [showJson, setShowJson] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const findMatchingInventoryItem = (name) => {
    const target = String(name || '').trim().toLowerCase();
    if (!target) return null;
    return inventory.find((item) => String(item.name || '').trim().toLowerCase() === target) || null;
  };

  const handleFileUpload = async (e) => {
    const file = Array.from(e.target.files || [])[0];
    if (!file) return;

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    if (file.type.startsWith('image/')) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setError(null);
    setMergeMsg(null);
    setSuccessData(null);
    setRows([]);

    try {
      const response = await fetch(`${OCR_API_URL}/api/ocr-bill`, {
        method: 'POST',
        body: formData
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.detail || `OCR processing failed with status ${response.status}`);
      }
      setSuccessData(result);
      const extracted = Array.isArray(result.extracted_items) ? result.extracted_items : [];
      setRows(
        extracted.map((item, idx) => ({
          id: `ocr-${idx}-${Date.now()}`,
          selected: true,
          name: String(item.name || '').trim(),
          quantity: Number(item.quantity ?? 1),
          price: Number(item.price ?? 0)
        }))
      );
    } catch (err) {
      setError(err.message || 'Failed to connect to OCR service.');
    } finally {
      setLoading(false);
    }
  };

  const toggleAll = (selected) => {
    setRows((prev) => prev.map((r) => ({ ...r, selected })));
  };

  const updateRow = (id, field, value) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleMergeSelected = async () => {
    if (merging) return;
    setError(null);
    setMergeMsg(null);

    const selectedRows = rows.filter((r) => r.selected);
    if (selectedRows.length === 0) {
      setError('Select at least one receipt item to merge into inventory.');
      return;
    }

    setMerging(true);
    let mergedCount = 0;
    let createdCount = 0;
    const failedNames = [];
    const nextInventory = [...inventory];

    try {
      for (const row of selectedRows) {
        const cleanName = String(row.name || '').trim();
        const addQty = Number(row.quantity);
        const unitPrice = Number(row.price);

        if (!cleanName || Number.isNaN(addQty) || addQty <= 0 || Number.isNaN(unitPrice) || unitPrice < 0) {
          failedNames.push(cleanName || 'Unnamed item');
          continue;
        }

        const existingIdx = nextInventory.findIndex(
          (item) => String(item.name || '').trim().toLowerCase() === cleanName.toLowerCase()
        );

        if (existingIdx !== -1) {
          const existingItem = nextInventory[existingIdx];
          const itemId = existingItem._id || existingItem.id;
          const newStock = Number(existingItem.stock || 0) + addQty;

          const res = await fetch(`${AUTH_API_URL}/api/inventory/${itemId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ stock: newStock })
          });

          if (!res.ok) {
            failedNames.push(cleanName);
            continue;
          }

          const updated = await res.json();
          nextInventory[existingIdx] = {
            ...existingItem,
            ...updated,
            id: updated._id || updated.id || itemId,
            stock: updated.stock ?? newStock
          };
          mergedCount += 1;
        } else {
          const res = await fetch(`${AUTH_API_URL}/api/inventory`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              name: cleanName,
              price: unitPrice,
              stock: addQty
            })
          });

          if (!res.ok) {
            failedNames.push(cleanName);
            continue;
          }

          const created = await res.json();
          nextInventory.push({ ...created, id: created._id || created.id });
          createdCount += 1;
        }
      }

      setInventory(nextInventory);
      const remaining = rows.filter((r) => !r.selected || failedNames.includes(r.name.trim()));
      setRows(remaining);

      if (failedNames.length > 0) {
        setError(`Could not merge: ${failedNames.join(', ')}`);
      }
      if (mergedCount > 0 || createdCount > 0) {
        const parts = [];
        if (mergedCount > 0) parts.push(`merged ${mergedCount} into existing inventory`);
        if (createdCount > 0) parts.push(`added ${createdCount} new item(s) (no match found)`);
        setMergeMsg(`Done: ${parts.join(', ')}.`);
      }
    } catch {
      setError('Failed to merge receipt items into inventory.');
    } finally {
      setMerging(false);
    }
  };

  return (
    <div
      style={{
        ...styles.card,
        background: theme.cardBg,
        borderColor: theme.border,
        padding: isMobile ? '16px' : '25px',
        maxWidth: '960px',
        margin: '0 auto',
        boxSizing: 'border-box'
      }}
    >
      <h2 style={styles.cardTitle}>{t.ocrTab}</h2>
      <div
        style={{
          background: theme.inputBg,
          border: `1px solid ${theme.border}`,
          padding: isMobile ? '16px' : '24px',
          borderRadius: '10px',
          color: theme.text,
          textAlign: 'center'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
          <FileText size={48} color="#6366f1" />
        </div>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>{t.ocrTitle}</h4>
        <p style={{ fontSize: '14px', opacity: 0.8, margin: '0 auto 24px auto', maxWidth: '460px' }}>
          {t.ocrDesc}
        </p>

        <label
          style={{
            background: '#6366f1',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '15px',
            fontWeight: 'bold',
            maxWidth: '100%',
            boxSizing: 'border-box'
          }}
        >
          <Upload size={18} />
          {loading ? t.ocrProcessing : t.ocrUploadBtn}
          <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleFileUpload} style={{ display: 'none' }} disabled={loading} />
        </label>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
          {error}
        </div>
      )}

      {mergeMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid #10b981', color: '#10b981', padding: '15px', borderRadius: '8px', marginTop: '20px', fontWeight: '600' }}>
          {mergeMsg}
        </div>
      )}

      {(successData || imagePreview) && (
        <div style={{ marginTop: '24px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {imagePreview && (
            <div style={{ flex: '1 1 260px', maxWidth: isMobile ? '100%' : '340px', width: '100%' }}>
              <h4 style={{ marginBottom: '10px' }}>Document Preview</h4>
              <img
                src={imagePreview}
                alt="Uploaded Document"
                style={{ width: '100%', maxHeight: '360px', objectFit: 'contain', borderRadius: '8px', border: `1px solid ${theme.border}` }}
              />
            </div>
          )}

          {successData && (
            <div
              style={{
                flex: '2 1 320px',
                minWidth: 0,
                width: '100%',
                background: theme.inputBg,
                padding: isMobile ? '14px' : '20px',
                borderRadius: '8px',
                border: `1px solid ${theme.border}`,
                boxSizing: 'border-box'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <div style={{ fontSize: '16px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                  <CheckCircle2 size={20} />
                  {t.ocrReviewTitle}
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => toggleAll(true)} style={{ ...styles.themeToggleBtn, fontSize: '12px' }}>{t.ocrSelectAll}</button>
                  <button type="button" onClick={() => toggleAll(false)} style={{ ...styles.themeToggleBtn, fontSize: '12px' }}>{t.ocrClearAll}</button>
                  <button type="button" onClick={() => setShowJson((prev) => !prev)} style={{ ...styles.themeToggleBtn, fontSize: '12px' }}>
                    {showJson ? t.ocrHideJson : t.ocrShowJson}
                  </button>
                </div>
              </div>

              {rows.length === 0 ? (
                <p style={styles.subText}>No line items extracted from this receipt.</p>
              ) : (
                <>
                  <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table style={{ width: '100%', minWidth: '520px', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${theme.border}`, textAlign: 'left' }}>
                          <th style={{ padding: '8px 6px' }}>Use</th>
                          <th style={{ padding: '8px 6px' }}>Item Name</th>
                          <th style={{ padding: '8px 6px' }}>Qty to Add</th>
                          <th style={{ padding: '8px 6px' }}>Price (₹)</th>
                          <th style={{ padding: '8px 6px' }}>Inventory Match</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => {
                          const match = findMatchingInventoryItem(row.name);
                          return (
                            <tr key={row.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                              <td style={{ padding: '8px 6px' }}>
                                <input
                                  type="checkbox"
                                  checked={row.selected}
                                  onChange={(e) => updateRow(row.id, 'selected', e.target.checked)}
                                />
                              </td>
                              <td style={{ padding: '8px 6px' }}>
                                <input
                                  type="text"
                                  value={row.name}
                                  onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                                  style={{ ...styles.input, minWidth: '130px', padding: '6px 8px', background: theme.cardBg, color: theme.text, borderColor: theme.border }}
                                />
                              </td>
                              <td style={{ padding: '8px 6px', width: '95px' }}>
                                <input
                                  type="number"
                                  min="0.01"
                                  step="any"
                                  value={row.quantity}
                                  onChange={(e) => updateRow(row.id, 'quantity', e.target.value)}
                                  style={{ ...styles.input, width: '78px', padding: '6px 8px', background: theme.cardBg, color: theme.text, borderColor: theme.border }}
                                />
                              </td>
                              <td style={{ padding: '8px 6px', width: '105px' }}>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={row.price}
                                  onChange={(e) => updateRow(row.id, 'price', e.target.value)}
                                  style={{ ...styles.input, width: '88px', padding: '6px 8px', background: theme.cardBg, color: theme.text, borderColor: theme.border }}
                                />
                              </td>
                              <td style={{ padding: '8px 6px', fontSize: '12px' }}>
                                {match ? (
                                  <span style={{ color: '#10b981', fontWeight: '600' }}>
                                    Merge (Stock: {match.stock} → {Number(match.stock) + Number(row.quantity || 0)})
                                  </span>
                                ) : (
                                  <span style={{ color: '#f59e0b' }}>No match (adds new)</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    disabled={merging}
                    onClick={handleMergeSelected}
                    style={{ ...styles.submitBtn, marginTop: '16px', width: '100%' }}
                  >
                    {merging ? t.ocrMerging : t.ocrMergeBtn}
                  </button>
                </>
              )}

              {showJson && (
                <pre style={{ background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '6px', fontSize: '12px', overflowX: 'auto', color: theme.text, marginTop: '16px' }}>
                  {JSON.stringify(successData, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ================= AUTH VIEWS ================= */

function LoginView({ isMobile, onLoginSuccess, onSwitchToSignup, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.token, data.user);
      } else {
        setError(data.error || 'Login failed.');
      }
    } catch {
      setError('Cannot connect to backend server. Make sure server.js is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ ...authStyles.loginBodyBlue, padding: isMobile ? '16px 12px' : '20px 0' }}>
      <div style={{ ...authStyles.cardBlue, padding: isMobile ? '1.5rem' : '2.5rem', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '1.5rem' }}>
          <h1 style={{ ...authStyles.titleBlue, fontSize: isMobile ? '1.45rem' : '1.8rem', margin: 0 }}>SmartDukaan Login</h1>
          <button onClick={onBack} style={{ background: 'transparent', border: '1px solid #60a5fa', color: '#60a5fa', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>← Back to Home</button>
        </div>
        {error && <p style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" style={authStyles.inputFieldBlue} required />
          </div>
          <button type="submit" disabled={submitting} style={authStyles.submitBtnBlue}>{submitting ? 'Logging in...' : 'Login'}</button>
        </form>
        <div style={authStyles.signupText}>
          Don't have an account? <span onClick={onSwitchToSignup} style={authStyles.linkBlue}>Sign Up</span>
        </div>
      </div>
    </div>
  );
}

function SignupView({ isMobile, onSignupSuccess, onSwitchToLogin, onBack }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    shopName: '',
    ownerName: '',
    phone: '',
    address: '',
    gstin: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => onSignupSuccess(), 1500);
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch {
      setError('Cannot connect to backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ ...authStyles.loginBodyBlue, padding: isMobile ? '16px 12px' : '20px 0' }}>
      <div style={{ ...authStyles.cardBlue, padding: isMobile ? '1.5rem' : '2.5rem', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '1.5rem' }}>
          <h1 style={{ ...authStyles.titleBlue, fontSize: isMobile ? '1.45rem' : '1.8rem', margin: 0 }}>SmartDukaan Signup</h1>
          <button onClick={onBack} style={{ background: 'transparent', border: '1px solid #60a5fa', color: '#60a5fa', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>← Back to Home</button>
        </div>
        {error && <p style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
        {success && <p style={{ color: '#10b981', marginBottom: '1rem', fontSize: '0.9rem' }}>{success}</p>}
        <form onSubmit={handleSubmit}>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Username *</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Choose a username" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="eg: something@gmail.com" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Password *</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Create a password" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Shop Name *</label>
            <input type="text" name="shopName" value={formData.shopName} onChange={handleChange} placeholder="e.g. Sharma General Store" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Owner Name *</label>
            <input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} placeholder="e.g. Rajesh Sharma" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Phone Number (10 Digits) *</label>
            <input type="tel" maxLength="10" name="phone" value={formData.phone} onChange={handleChange} placeholder="9876543210" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>Shop Address * (Compulsory)</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="14/2 Park Street" style={authStyles.inputFieldBlue} required />
          </div>
          <div style={authStyles.inputGroup}>
            <label style={authStyles.label}>GSTIN * (Compulsory)</label>
            <input type="text" name="gstin" value={formData.gstin} onChange={handleChange} placeholder="19AABCT1332L1ZS" style={authStyles.inputFieldBlue} required />
          </div>
          <button type="submit" disabled={submitting} style={authStyles.submitBtnBlue}>{submitting ? 'Creating Account...' : 'Complete Sign Up'}</button>
        </form>
        <div style={authStyles.signupText}>
          Already have an account? <span onClick={onSwitchToLogin} style={authStyles.linkBlue}>Login</span>
        </div>
      </div>
    </div>
  );
}

/* ================= DASHBOARD MODULE VIEWS ================= */

function InventoryView({ t, theme, isMobile, inventory, setInventory, token }) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [stockDrafts, setStockDrafts] = useState({});
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMsg({ text: '', type: '' });
    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: productName,
          price: parseFloat(price),
          stock: parseInt(stock, 10)
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ text: data.error || 'Failed to add item.', type: 'error' });
        return;
      }
      const created = { ...data, id: data._id || data.id };
      setInventory((prev) => [...prev, created]);
      setMsg({ text: t.itemAddedSuccess, type: 'success' });
      setProductName('');
      setPrice('');
      setStock('');
    } catch {
      setMsg({ text: 'Failed to reach backend.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockUpdate = async (id, updatedStockVal) => {
    const parsedStock = parseInt(updatedStockVal, 10);
    if (Number.isNaN(parsedStock) || parsedStock < 0) return;
    try {
      const res = await fetch(`${AUTH_API_URL}/api/inventory/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ stock: parsedStock })
      });
      const data = await res.json();
      if (!res.ok) return;
      const nextStock = data.stock ?? parsedStock;
      setInventory((prev) =>
        prev.map((item) => (item.id === id ? { ...item, stock: nextStock } : item))
      );
      setStockDrafts((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    } catch {
      // Ignore transient error in inline update
    }
  };

  return (
    <div style={{ ...styles.gridContainer, gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(380px, 1fr))', gap: isMobile ? '16px' : '25px' }}>
      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.addProduct}</h2>
        <form onSubmit={handleAddItem} style={styles.form}>
          <div>
            <label style={styles.label}>{t.productName}</label>
            <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder={t.productNamePlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.sellingPrice}</label>
            <input type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={t.pricePlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.initialStock}</label>
            <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder={t.stockPlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <button type="submit" disabled={submitting} style={styles.submitBtn}>{submitting ? 'Saving...' : t.saveItem}</button>
          {msg.text && <p style={{ color: msg.type === 'success' ? '#10b981' : '#ef4444', margin: 0, fontSize: '13px' }}>{msg.text}</p>}
        </form>
      </div>

      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.stockManagement}</h2>
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ minWidth: isMobile ? '420px' : 'auto' }}>
            <div style={styles.tableHeader}>
              <span style={{ flex: 2 }}>{t.tableProdName}</span>
              <span style={{ flex: 1 }}>{t.tablePrice}</span>
              <span style={{ flex: 1.5 }}>{t.tableStockInput}</span>
            </div>
            {inventory.length === 0 ? (
              <p style={styles.subText}>{t.noStock}</p>
            ) : (
              inventory.map((item) => {
                const isLowStock = item.stock < 5;
                const draftVal = stockDrafts[item.id] !== undefined ? stockDrafts[item.id] : item.stock;
                return (
                  <div key={item.id} style={{ ...styles.tableRow, borderColor: theme.border, alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 2, minWidth: 0 }}>
                      <span style={{ fontWeight: '500', display: 'block', wordBreak: 'break-word' }}>{item.name}</span>
                      {isLowStock && <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 'bold' }}>{t.lowStockWarning}</span>}
                    </div>
                    <span style={{ flex: 1 }}>₹{Number(item.price).toFixed(2)}</span>
                    <div style={{ flex: 1.5, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input
                        type="number"
                        min="0"
                        value={draftVal}
                        onChange={(e) => setStockDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        style={{ width: '64px', padding: '6px', textAlign: 'center', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px', boxSizing: 'border-box' }}
                      />
                      <button
                        type="button"
                        onClick={() => handleStockUpdate(item.id, draftVal)}
                        style={{ ...styles.submitBtn, padding: '8px 10px', fontSize: '12px' }}
                      >
                        {t.updateBtn}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BillingView({
  t,
  theme,
  isMobile,
  inventory,
  setInventory,
  refreshLedger,
  refreshKhata,
  token
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [qtyDrafts, setQtyDrafts] = useState({});
  const [cart, setCart] = useState([]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [gstRate, setGstRate] = useState(5);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const filteredInventory = inventory.filter(
    (item) => searchTerm.trim() && item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product, addQty = 1) => {
    const qtyToAdd = parseInt(addQty, 10);
    if (Number.isNaN(qtyToAdd) || qtyToAdd <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity + qtyToAdd > product.stock) {
          alert('Cannot add more than available stock!');
          return prev;
        }
        return prev.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + qtyToAdd } : item));
      }
      if (qtyToAdd > product.stock) {
        alert('Requested quantity exceeds available stock!');
        return prev;
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: qtyToAdd, maxStock: product.stock }];
    });
    setSearchTerm('');
  };

  const updateCartItemQuantity = (id, newQty) => {
    const qty = parseInt(newQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (qty > item.maxStock) {
            alert(`Cannot exceed available stock limit (${item.maxStock})!`);
            return item;
          }
          return { ...item, quantity: qty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((item) => item.id !== id));

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstAmount = (subtotal * gstRate) / 100;
  const grandTotal = subtotal + gstAmount;

  const handleBill = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMsg({ text: '', type: '' });
    if (phoneNumber.length !== 10) {
      setMsg({ text: t.phoneError, type: 'error' });
      return;
    }
    if (cart.length === 0) {
      setMsg({ text: t.cartError, type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/billing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: cart.map((c) => ({ _id: c.id, qty: c.quantity })),
          paymentMethod,
          customerDetails: { name: customerName, phone: phoneNumber }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ text: data.error || 'Checkout failed.', type: 'error' });
        return;
      }

      setInventory((prevInv) =>
        prevInv.map((prod) => {
          const cartItemMatch = cart.find((c) => c.id === prod.id);
          return cartItemMatch ? { ...prod, stock: Math.max(0, prod.stock - cartItemMatch.quantity) } : prod;
        })
      );

      if (paymentMethod === 'CASH' || paymentMethod === 'UPI') {
        await refreshLedger();
        setMsg({ text: t.checkoutSuccessCash, type: 'success' });
      } else {
        await refreshKhata();
        setMsg({ text: t.checkoutSuccessKhata, type: 'success' });
      }

      setPhoneNumber('');
      setCustomerName('');
      setCart([]);
    } catch {
      setMsg({ text: 'Failed to reach billing server.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ ...styles.gridContainer, gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(380px, 1fr))', gap: isMobile ? '16px' : '25px' }}>
      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', position: 'relative', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.billing}</h2>

        <div style={{ marginBottom: '20px', position: 'relative' }}>
          <label style={styles.label}>{t.searchLabel}</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }}
          />
          {searchTerm.trim() && (
            <div style={{ position: 'absolute', top: '75px', left: 0, right: 0, background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: '6px', zIndex: 10, maxHeight: '220px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              {filteredInventory.length === 0 ? (
                <div style={{ padding: '10px', fontSize: '13px', opacity: 0.7 }}>{t.noMatch}</div>
              ) : (
                filteredInventory.map((item) => {
                  const qtyVal = qtyDrafts[item.id] ?? 1;
                  return (
                    <div key={item.id} style={{ padding: '10px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: '12px', opacity: 0.8 }}>₹{item.price} | Stock: {item.stock}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input
                          type="number"
                          min="1"
                          max={item.stock}
                          value={qtyVal}
                          onChange={(e) => setQtyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                          style={{ width: '50px', padding: '6px', textAlign: 'center', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px', boxSizing: 'border-box' }}
                        />
                        <button type="button" onClick={() => addToCart(item, qtyVal)} style={{ ...styles.submitBtn, padding: '6px 10px', fontSize: '12px' }}>{t.addBtn}</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>{t.activeCart}</h4>
          {cart.length === 0 ? (
            <p style={styles.subText}>{t.noCart}</p>
          ) : (
            cart.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', padding: '8px 0', borderBottom: `1px solid ${theme.border}` }}>
                <span style={{ flex: '1 1 120px', wordBreak: 'break-word' }}>{item.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => updateCartItemQuantity(item.id, e.target.value)} style={{ width: '50px', padding: '6px', textAlign: 'center', background: theme.inputBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px', boxSizing: 'border-box' }} />
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  <button type="button" onClick={() => removeFromCart(item.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px' }}>X</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.billSummary}</h2>
        <div style={{ background: theme.inputBg, padding: '12px', borderRadius: '8px', marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{t.subtotal}</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>{t.gstRate}</span>
            <select value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} style={{ padding: '6px', background: theme.cardBg, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: '4px', maxWidth: '100%' }}>
              <option value={0}>{t.gst0}</option>
              <option value={5}>{t.gst5}</option>
              <option value={12}>{t.gst12}</option>
              <option value={18}>{t.gst18}</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', opacity: 0.8 }}>
            <span>{t.totalTax}</span>
            <span>+₹{gstAmount.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '16px', borderTop: `1px solid ${theme.border}`, paddingTop: '6px', marginTop: '4px' }}>
            <span>{t.grandTotal}</span>
            <span style={{ color: '#10b981' }}>₹{grandTotal.toFixed(2)}</span>
          </div>
        </div>

        {paymentMethod === 'UPI' && (
          <div style={{ background: theme.inputBg, border: '2px dashed #6366f1', padding: '15px', borderRadius: '8px', marginBottom: '15px', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 5px 0', color: '#6366f1' }}>{t.digitalPaymentBox}</h4>
            <p style={{ fontSize: '12px', margin: '0 0 10px 0', opacity: 0.8 }}>{t.scanInstruction}</p>
            <div style={{ background: '#fff', padding: '10px', display: 'inline-block', borderRadius: '6px', maxWidth: '100%' }}>
              <img src="/qr.jpeg" alt="Shop UPI QR Code" style={{ display: 'block', width: '130px', maxWidth: '100%', height: 'auto', objectFit: 'contain' }} />
            </div>
            <div style={{ fontSize: '11px', marginTop: '8px', opacity: 0.7 }}>Amount to collect: ₹{grandTotal.toFixed(2)}</div>
          </div>
        )}

        <form onSubmit={handleBill} style={styles.form}>
          <div>
            <label style={styles.label}>{t.customerName}</label>
            <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder={t.customerNamePlaceholder} style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.customerPhone}</label>
            <input type="tel" maxLength="10" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder={t.phonePlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.checkoutMode}</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }}>
              <option value="CASH">{t.cashMode}</option>
              <option value="UPI">{t.upiMode}</option>
              <option value="KHATA">{t.khataMode}</option>
            </select>
          </div>
          <button type="submit" disabled={submitting} style={styles.submitBtn}>{submitting ? 'Processing...' : t.completeCheckout}</button>
          {msg.text && <p style={{ color: msg.type === 'success' ? '#10b981' : '#ef4444', margin: '5px 0 0' }}>{msg.text}</p>}
        </form>
      </div>
    </div>
  );
}

function ExpensesView({ t, theme, isMobile, expenses, setExpenses, token }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMsg({ text: '', type: '' });
    const parsedAmt = parseFloat(amount);
    if (Number.isNaN(parsedAmt) || parsedAmt <= 0) {
      setMsg({ text: 'Amount must be greater than 0.', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          description: description.trim(),
          amount: parsedAmt,
          category
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ text: data.error || 'Failed to save expense.', type: 'error' });
        return;
      }

      const savedExpense = {
        ...data,
        id: data._id || data.id || 'EXP-' + Math.floor(1000 + Math.random() * 9000),
        amount: Number(data.amount ?? parsedAmt),
        date: data.date || new Date()
      };
      setExpenses((prev) => [savedExpense, ...prev]);
      setMsg({ text: t.expenseSuccess, type: 'success' });
      setDescription('');
      setAmount('');
    } catch {
      setMsg({ text: 'Cannot connect to backend server.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const totalExpenseSum = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  return (
    <div style={{ ...styles.gridContainer, gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(380px, 1fr))', gap: isMobile ? '16px' : '25px' }}>
      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.expenseTitle}</h2>
        <form onSubmit={handleAddExpense} style={styles.form}>
          <div>
            <label style={styles.label}>{t.descLabel}</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.descPlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.amountLabel}</label>
            <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t.amountPlaceholder} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} />
          </div>
          <div>
            <label style={styles.label}>{t.categoryLabel}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }}>
              <option value="Utilities">{t.catUtilities}</option>
              <option value="Supplies">{t.catSupply}</option>
              <option value="Miscellaneous">{t.catMisc}</option>
            </select>
          </div>
          <button type="submit" disabled={submitting} style={styles.submitBtn}>{submitting ? 'Saving...' : t.addExpenseBtn}</button>
          {msg.text && <p style={{ color: msg.type === 'success' ? '#10b981' : '#ef4444', margin: 0, fontSize: '13px' }}>{msg.text}</p>}
        </form>
      </div>

      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '15px' }}>
          <h2 style={{ ...styles.cardTitle, margin: 0 }}>{t.recentExpenses}</h2>
          <span style={{ background: '#ef4444', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold' }}>
            {t.totalExpenses}: ₹{totalExpenseSum.toFixed(2)}
          </span>
        </div>
        {expenses.length === 0 ? (
          <p style={styles.subText}>{t.noExpenses}</p>
        ) : (
          expenses.map((exp) => (
            <div key={exp.id} style={{ ...styles.tableRow, borderColor: theme.border, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong>{exp.description}</strong>
                <div style={{ fontSize: '12px', opacity: 0.7 }}>{exp.category} • {new Date(exp.date).toLocaleDateString()}</div>
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#ef4444' }}>-₹{Number(exp.amount || 0).toFixed(2)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function KhataView({ t, theme, isMobile, khataList, setKhataList, refreshLedger, token }) {
  const [payingId, setPayingId] = useState(null);

  const markAsPaid = async (khataItem) => {
    const id = khataItem._id;
    if (payingId === id) return;
    setPayingId(id);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/khata/pay/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setKhataList((prev) => prev.filter((k) => k._id !== id));
        await refreshLedger();
      }
    } catch {
      // Ignore transient error
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
      <h2 style={styles.cardTitle}>{t.khataTitle}</h2>
      {khataList.length === 0 ? (
        <p style={styles.subText}>{t.noKhata}</p>
      ) : (
        khataList.map((k) => (
          <div key={k._id} style={{ ...styles.tableRow, borderColor: theme.border, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <strong>{k.customerName}</strong> ({k.phoneNumber})
              <div style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '13px' }}>Due: ₹{Number(k.amount).toFixed(2)}</div>
            </div>
            <button
              type="button"
              disabled={payingId === k._id}
              onClick={() => markAsPaid(k)}
              style={{ background: '#10b981', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', width: isMobile ? '100%' : 'auto' }}
            >
              {payingId === k._id ? 'Updating...' : t.markPaid}
            </button>
          </div>
        ))
      )}
    </div>
  );
}

function ReportsView({ t, theme, isMobile, inventory, transactions, report, totalExpenses, netBalance }) {
  const totalInventoryCost = inventory.reduce((sum, item) => sum + Number(item.price) * Number(item.stock), 0);

  const getBadgeStyle = (type) => {
    let bg = '#3b82f6';
    if (type === 'UPI') bg = '#8b5cf6';
    if (type === 'KHATA') bg = '#f59e0b';
    return {
      display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '11px',
      fontWeight: 'bold', color: '#fff', backgroundColor: bg, marginLeft: '8px', textTransform: 'uppercase'
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '14px' : '20px' }}>
      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.ledgerMetrics}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '15px' }}>
          <div style={{ background: theme.inputBg, padding: '15px', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
            <p style={styles.subText}>{t.totalRevenue}</p>
            <h3 style={{ color: '#10b981', margin: '5px 0 0' }}>+₹{report.totalRevenue.toFixed(2)}</h3>
          </div>
          <div style={{ background: theme.inputBg, padding: '15px', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
            <p style={styles.subText}>{t.totalExpenses}</p>
            <h3 style={{ color: '#ef4444', margin: '5px 0 0' }}>-₹{totalExpenses.toFixed(2)}</h3>
          </div>
          <div style={{ background: theme.inputBg, padding: '15px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
            <p style={styles.subText}>{t.netBalance}</p>
            <h3 style={{ color: '#3b82f6', margin: '5px 0 0' }}>₹{netBalance.toFixed(2)}</h3>
          </div>
          <div style={{ background: theme.inputBg, padding: '15px', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
            <p style={styles.subText}>{t.totalInventoryCost}</p>
            <h3 style={{ color: '#f59e0b', margin: '5px 0 0' }}>₹{totalInventoryCost.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', boxSizing: 'border-box' }}>
        <h2 style={styles.cardTitle}>{t.recentLedger}</h2>
        {transactions.length === 0 ? (
          <p style={styles.subText}>{t.noTransactions}</p>
        ) : (
          transactions.map((tx) => (
            <div key={tx.id} style={{ ...styles.tableRow, borderColor: theme.border, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                  <strong>{tx.store}</strong>
                  <span style={getBadgeStyle(tx.type)}>{tx.type}</span>
                </div>
                <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '2px' }}>Phone: {tx.phoneNumber} • {new Date(tx.date).toLocaleDateString()}</div>
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '16px', color: tx.type === 'KHATA' ? '#f59e0b' : '#10b981' }}>
                {tx.displayAmount}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ProfileView({ t, theme, isMobile, profile, setProfile, token }) {
  const [formData, setFormData] = useState(profile);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, '').slice(0, 10) }));
      return;
    }
    if (name === 'gstin') {
      setFormData((prev) => ({ ...prev, gstin: value.toUpperCase() }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setMsg({ text: '', type: '' });
    if (formData.phone.length !== 10) {
      setMsg({ text: 'Phone number must be exactly 10 digits.', type: 'error' });
      return;
    }
    if (!formData.address.trim() || !formData.gstin.trim()) {
      setMsg({ text: t.addressGstinRequired, type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ text: data.error || 'Failed to update profile.', type: 'error' });
        return;
      }

      setProfile({ ...formData, ...data });
      setMsg({ text: t.profileSuccess, type: 'success' });
    } catch {
      setMsg({ text: 'Cannot connect to backend server.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ ...styles.card, background: theme.cardBg, borderColor: theme.border, padding: isMobile ? '16px' : '25px', maxWidth: '600px', margin: 'auto', boxSizing: 'border-box' }}>
      <h2 style={styles.cardTitle}>{t.profileTitle}</h2>
      <form onSubmit={saveProfile} style={styles.form}>
        <div><label style={styles.label}>{t.shopNameLabel}</label><input type="text" name="shopName" value={formData.shopName} onChange={handleChange} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} /></div>
        <div><label style={styles.label}>{t.ownerNameLabel}</label><input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} /></div>
        <div><label style={styles.label}>{t.phoneNumLabelProfile}</label><input type="tel" maxLength="10" name="phone" value={formData.phone} onChange={handleChange} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} /></div>
        <div><label style={styles.label}>{t.addressLabel}</label><input type="text" name="address" value={formData.address} onChange={handleChange} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} /></div>
        <div><label style={styles.label}>{t.gstinLabel}</label><input type="text" name="gstin" value={formData.gstin} onChange={handleChange} required style={{ ...styles.input, background: theme.inputBg, color: theme.text, borderColor: theme.border }} /></div>
        <button type="submit" disabled={submitting} style={styles.submitBtn}>{submitting ? 'Saving...' : t.saveProfile}</button>
        {msg.text && <p style={{ color: msg.type === 'success' ? '#10b981' : '#ef4444', margin: '5px 0 0' }}>{msg.text}</p>}
      </form>
    </div>
  );
}

/* ================= STYLING ================= */
const authStyles = {
  loginBodyBlue: {
    backgroundColor: '#040912',
    backgroundImage: 'radial-gradient(circle at center, rgba(30, 58, 138, 0.25) 0%, rgba(4, 9, 18, 0.95) 70%)',
    backgroundAttachment: 'fixed', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#d1d5db', fontFamily: 'system-ui, sans-serif', padding: '20px 0'
  },
  cardBlue: {
    backgroundColor: '#0b1120', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '1.5rem', width: '100%', maxWidth: '460px', padding: '2.5rem', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
  },
  titleBlue: { fontSize: '1.8rem', fontWeight: '700', color: '#60a5fa' },
  inputFieldBlue: { width: '100%', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: '#ffffff', fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box', marginTop: '5px' },
  submitBtnBlue: { width: '100%', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', border: 'none', borderRadius: '0.5rem', padding: '0.8rem', color: '#ffffff', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '1.2rem' },
  linkBlue: { color: '#60a5fa', cursor: 'pointer', fontWeight: '500' },

  inputGroup: { marginBottom: '1rem' },
  label: { display: 'block', fontSize: '0.85rem', color: '#d1d5db', marginBottom: '0.2rem' },
  signupText: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: '#9ca3af' }
};

const styles = {
  appContainer: { minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif', paddingBottom: '40px', overflowX: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', borderBottom: '1px solid', flexWrap: 'wrap', gap: '15px' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '15px' },
  hindiBtn: { background: '#6366f1', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flexShrink: 0 },
  dashboardTitle: { margin: 0, fontSize: '20px', fontWeight: '700' },
  dashboardSub: { margin: '2px 0 0', fontSize: '12px', opacity: 0.7 },
  navMenu: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  navLink: (active, theme, isMobile) => ({
    background: active ? '#6366f1' : 'transparent',
    color: active ? '#fff' : theme.text,
    border: 'none',
    padding: isMobile ? '8px 12px' : '8px 14px',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    flexShrink: 0
  }),
  themeToggleBtn: { background: 'transparent', border: '1px solid currentColor', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' },
  logoutBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' },
  mainContent: { maxWidth: '1300px', margin: '30px auto', padding: '0 20px', boxSizing: 'border-box' },
  gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '25px' },
  card: { padding: '25px', borderRadius: '12px', border: '1px solid', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' },
  cardTitle: { margin: '0 0 15px 0', fontSize: '18px', fontWeight: '700' },
  subText: { fontSize: '13px', opacity: 0.7, marginBottom: '15px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px' },
  input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  submitBtn: { background: '#6366f1', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' },
  tableHeader: { display: 'flex', padding: '10px 0', borderBottom: '2px solid rgba(100,100,100,0.2)', fontWeight: 'bold', fontSize: '13px', opacity: 0.8 },
  tableRow: { display: 'flex', padding: '12px 0', borderBottom: '1px solid', justifyContent: 'space-between', fontSize: '14px' }
};