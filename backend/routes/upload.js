const express  = require('express');
const multer   = require('multer');
const { parse } = require('csv-parse');
const fs       = require('fs');
const path     = require('path');
const db       = require('../db');

const router = express.Router();

// Store uploaded files in /uploads folder temporarily
const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
});

// POST /api/upload
router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const filePath = req.file.path;
  const rows = [];

  try {
    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(parse({ columns: true, skip_empty_lines: true, trim: true }))
        .on('data', (row) => rows.push(row))
        .on('end',  resolve)
        .on('error', reject);
    });

    if (rows.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'CSV file is empty' });
    }

    // Validate required columns
    const required = ['transaction_id','timestamp','wallet_address','transaction_type','cryptocurrency','amount','price_usd','total_value_usd','fee_usd','status','network'];
    const missing  = required.filter(c => !Object.keys(rows[0]).includes(c));
    if (missing.length > 0) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: `Missing columns: ${missing.join(', ')}` });
    }

    // Batch insert (500 rows at a time)
    const BATCH = 500;
    let inserted = 0, skipped = 0;

    for (let i = 0; i < rows.length; i += BATCH) {
      const batch = rows.slice(i, i + BATCH);
      const values = batch.map(r => [
        r.transaction_id, r.timestamp, r.wallet_address,
        r.transaction_type, r.cryptocurrency,
        parseFloat(r.amount) || 0, parseFloat(r.price_usd) || 0,
        parseFloat(r.total_value_usd) || 0, parseFloat(r.fee_usd) || 0,
        r.status, r.network,
      ]);

      const sql = `
        INSERT IGNORE INTO transactions
          (transaction_id, timestamp, wallet_address, transaction_type, cryptocurrency,
           amount, price_usd, total_value_usd, fee_usd, status, network)
        VALUES ?`;

      const [result] = await db.query(sql, [values]);
      inserted += result.affectedRows;
      skipped  += batch.length - result.affectedRows;
    }

    fs.unlinkSync(filePath);
    res.json({
      message:  `Upload complete!`,
      inserted,
      skipped,
      total: rows.length,
    });

  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/upload/clear — reset the table
router.delete('/clear', async (req, res) => {
  try {
    await db.query('DELETE FROM transactions');
    res.json({ message: 'All transactions cleared successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
