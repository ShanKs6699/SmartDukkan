require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGO_URI = process.env.MONGO_URI;

if (!JWT_SECRET) {
  console.error('❌ Missing required environment variable: JWT_SECRET');
  process.exit(1);
}

if (!MONGO_URI) {
  console.error('❌ Missing required environment variable: MONGO_URI');
  process.exit(1);
}

// --- HELPERS ---
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const rollbackStock = async (userId, deductedItems) => {
  for (const item of deductedItems) {
    try {
      await Inventory.findOneAndUpdate(
        { _id: item._id, userId },
        { $inc: { stock: item.qty } }
      );
    } catch (rollbackErr) {
      console.error('⚠️ Stock rollback failed for item:', item._id, rollbackErr);
    }
  }
};

// --- MIDDLEWARE ---
app.use(express.json());
app.use(cors());

// --- DATABASE SCHEMAS & MODELS ---
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  shopName: { type: String, default: '', trim: true },
  ownerName: { type: String, default: '', trim: true },
  phone: { type: String, default: '', trim: true },
  address: { type: String, default: '', trim: true },
  gstin: { type: String, default: '', trim: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

const inventorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  category: { type: String, default: 'General', trim: true }
});
const Inventory = mongoose.model('Inventory', inventorySchema);

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: Array, required: true },
  totalAmount: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['CASH', 'UPI', 'KHATA'], required: true },
  date: { type: Date, default: Date.now }
});
const Transaction = mongoose.model('Transaction', transactionSchema);

const khataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true, trim: true },
  phone: { type: String, default: '', trim: true },
  dueAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['UNPAID', 'PAID'], default: 'UNPAID' },
  date: { type: Date, default: Date.now }
});
const Khata = mongoose.model('Khata', khataSchema);

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, default: 'Utilities', trim: true },
  date: { type: Date, default: Date.now }
});
const Expense = mongoose.model('Expense', expenseSchema);

// --- AUTH MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    req.user = decoded;
    next();
  });
};

// --- AUTH ROUTES ---
app.post('/api/auth/signup', async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      shopName = '',
      ownerName = '',
      phone = '',
      address = '',
      gstin = ''
    } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const cleanUsername = String(username).trim();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: cleanUsername }]
    });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username: cleanUsername,
      email: normalizedEmail,
      password: hashedPassword,
      shopName: String(shopName).trim(),
      ownerName: String(ownerName).trim(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      gstin: String(gstin).trim()
    });
    await newUser.save();

    res.status(201).json({
      message: 'User registered successfully!',
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        shopName: newUser.shopName,
        ownerName: newUser.ownerName,
        phone: newUser.phone,
        address: newUser.address,
        gstin: newUser.gstin
      }
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).json({ error: 'Username or email already exists.' });
    }
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const user = await User.findOne({ username: String(username).trim() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      username: user.username,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        shopName: user.shopName,
        ownerName: user.ownerName,
        phone: user.phone,
        address: user.address,
        gstin: user.gstin
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// --- INVENTORY ROUTES ---
app.get('/api/inventory', authenticateToken, async (req, res) => {
  try {
    const items = await Inventory.find({ userId: req.user.userId });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

app.post('/api/inventory', authenticateToken, async (req, res) => {
  try {
    const { name, price, stock, category } = req.body;
    const numPrice = Number(price);
    const numStock = Number(stock);

    if (!name || !String(name).trim() || Number.isNaN(numPrice) || numPrice < 0 || Number.isNaN(numStock) || numStock < 0) {
      return res.status(400).json({ error: 'Valid name, non-negative price, and non-negative stock are required.' });
    }

    const newItem = new Inventory({
      userId: req.user.userId,
      name: String(name).trim(),
      price: numPrice,
      stock: numStock,
      category: category ? String(category).trim() : 'General'
    });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add item' });
  }
});

app.put('/api/inventory/:id', authenticateToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid inventory item ID.' });
    }

    const updates = {};
    if (req.body.name !== undefined) {
      if (!String(req.body.name).trim()) return res.status(400).json({ error: 'Item name cannot be empty.' });
      updates.name = String(req.body.name).trim();
    }
    if (req.body.price !== undefined) {
      const p = Number(req.body.price);
      if (Number.isNaN(p) || p < 0) return res.status(400).json({ error: 'Price must be a non-negative number.' });
      updates.price = p;
    }
    if (req.body.stock !== undefined) {
      const s = Number(req.body.stock);
      if (Number.isNaN(s) || s < 0) return res.status(400).json({ error: 'Stock must be a non-negative number.' });
      updates.stock = s;
    }
    if (req.body.category !== undefined) {
      updates.category = String(req.body.category).trim() || 'General';
    }

    const updated = await Inventory.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: updates },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inventory item not found.' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update inventory item' });
  }
});

app.delete('/api/inventory/:id', authenticateToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid inventory item ID.' });
    }

    const deleted = await Inventory.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!deleted) return res.status(404).json({ error: 'Inventory item not found.' });
    res.json({ message: 'Inventory item deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete inventory item' });
  }
});

// --- BILLING / TRANSACTION ROUTES ---
app.post('/api/billing', authenticateToken, async (req, res) => {
  const deductedItems = [];
  try {
    const { items, paymentMethod, customerDetails } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart items are required.' });
    }
    if (!['CASH', 'UPI', 'KHATA'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method.' });
    }
    if (paymentMethod === 'KHATA' && (!customerDetails || !customerDetails.name || !String(customerDetails.name).trim())) {
      return res.status(400).json({ error: 'Customer name is required for KHATA.' });
    }

    let serverTotal = 0;
    const pricedItems = [];

    for (const item of items) {
      const qty = Number(item.qty);
      if (!item._id || !isValidObjectId(item._id) || Number.isNaN(qty) || qty <= 0) {
        return res.status(400).json({ error: 'Each item must have a valid _id and positive qty.' });
      }

      const dbItem = await Inventory.findOne({ _id: item._id, userId: req.user.userId });
      if (!dbItem) {
        return res.status(404).json({ error: `Item not found: ${item._id}` });
      }
      if (dbItem.stock < qty) {
        return res.status(400).json({ error: `Insufficient stock for ${dbItem.name}.` });
      }

      const lineTotal = dbItem.price * qty;
      serverTotal += lineTotal;
      pricedItems.push({
        _id: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        qty,
        lineTotal
      });
    }

    for (const pItem of pricedItems) {
      const updatedStock = await Inventory.findOneAndUpdate(
        { _id: pItem._id, userId: req.user.userId, stock: { $gte: pItem.qty } },
        { $inc: { stock: -pItem.qty } },
        { new: true }
      );
      if (!updatedStock) {
        await rollbackStock(req.user.userId, deductedItems);
        return res.status(409).json({ error: `Stock changed while processing ${pItem.name}. Please retry.` });
      }
      deductedItems.push(pItem);
    }

    const newTx = new Transaction({
      userId: req.user.userId,
      items: pricedItems,
      totalAmount: serverTotal,
      paymentMethod
    });
    await newTx.save();

    if (paymentMethod === 'KHATA') {
      const newKhata = new Khata({
        userId: req.user.userId,
        customerName: String(customerDetails.name).trim(),
        phone: customerDetails.phone ? String(customerDetails.phone).trim() : '',
        dueAmount: serverTotal
      });
      await newKhata.save();
    }

    res.status(201).json({ message: 'Checkout successful!', transaction: newTx });
  } catch (err) {
    await rollbackStock(req.user.userId, deductedItems);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// --- KHATA / LEDGER ROUTES ---
app.get('/api/khata', authenticateToken, async (req, res) => {
  try {
    const khataList = await Khata.find({ userId: req.user.userId, status: 'UNPAID' }).sort({ date: -1 });
    res.json(khataList);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch Khata records' });
  }
});

app.get('/api/khata/paid', authenticateToken, async (req, res) => {
  try {
    const paidList = await Khata.find({ userId: req.user.userId, status: 'PAID' }).sort({ date: -1 });
    res.json(paidList);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch paid Khata records' });
  }
});

app.post('/api/khata/pay/:id', authenticateToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid Khata record ID.' });
    }

    const updated = await Khata.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status: 'PAID' },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Khata record not found.' });
    }
    res.json({ message: 'Khata marked as paid!', khata: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update Khata status' });
  }
});

// --- EXPENSE ROUTES ---
app.get('/api/expenses', authenticateToken, async (req, res) => {
  try {
    const list = await Expense.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

app.post('/api/expenses', authenticateToken, async (req, res) => {
  try {
    const { description, amount, category } = req.body;
    const numAmt = Number(amount);
    if (!description || !String(description).trim() || Number.isNaN(numAmt) || numAmt <= 0) {
      return res.status(400).json({ error: 'Valid description and positive amount are required.' });
    }
    const newExp = new Expense({
      userId: req.user.userId,
      description: String(description).trim(),
      amount: numAmt,
      category: category ? String(category).trim() : 'Utilities'
    });
    await newExp.save();
    res.status(201).json(newExp);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save expense' });
  }
});

// --- TRANSACTION HISTORY ROUTE ---
app.get('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const txList = await Transaction.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json(txList);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// --- STORE PROFILE ROUTES ---
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { shopName, ownerName, phone, address, gstin } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      {
        $set: {
          ...(shopName !== undefined ? { shopName: String(shopName).trim() } : {}),
          ...(ownerName !== undefined ? { ownerName: String(ownerName).trim() } : {}),
          ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
          ...(address !== undefined ? { address: String(address).trim() } : {}),
          ...(gstin !== undefined ? { gstin: String(gstin).trim().toUpperCase() } : {})
        }
      },
      { new: true }
    ).select('-password');
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// --- START SERVER ONLY AFTER DB CONNECTS ---
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  });