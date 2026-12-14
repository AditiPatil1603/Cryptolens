const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// Routes
app.use('/api/upload',   require('./routes/upload'));
app.use('/api/insights', require('./routes/insights'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CryptoLens API is running 🚀', time: new Date() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 CryptoLens Backend running on http://localhost:${PORT}`);
  console.log(`📊 API Endpoints:`);
  console.log(`   POST   /api/upload             → Upload CSV`);
  console.log(`   DELETE /api/upload/clear       → Clear all data`);
  console.log(`   GET    /api/insights/summary   → Key metrics`);
  console.log(`   GET    /api/insights/coins      → Coin performance`);
  console.log(`   GET    /api/insights/whales     → Top wallets`);
  console.log(`   GET    /api/insights/daily      → Daily trends`);
  console.log(`   GET    /api/insights/suspicious → Suspicious activity`);
  console.log(`   GET    /api/insights/pressure   → Buy/Sell pressure`);
  console.log(`   GET    /api/insights/fees       → Network fees`);
  console.log(`   GET    /api/insights/hourly     → Hourly patterns`);
  console.log(`   GET    /api/insights/transactions → Transaction table`);
});
