const express = require('express');
const db      = require('../db');
const router  = express.Router();

// ── Helper ────────────────────────────────────────────────────────────────
async function q(sql, params = []) {
  const [rows] = await db.query(sql, params);
  return rows;
}

// GET /api/insights/summary
router.get('/summary', async (req, res) => {
  try {
    const [row] = await q('SELECT * FROM vw_summary');
    res.json(row);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/coins
router.get('/coins', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_coin_performance');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/whales
router.get('/whales', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_whale_wallets');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/daily
router.get('/daily', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_daily_trends ORDER BY trade_date DESC LIMIT 90');
    res.json(rows.reverse());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/monthly
router.get('/monthly', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_monthly_volume');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/suspicious
router.get('/suspicious', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_suspicious_activity');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/fees
router.get('/fees', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_network_fees');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/hourly
router.get('/hourly', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_hourly_pattern');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/pressure
router.get('/pressure', async (req, res) => {
  try {
    const rows = await q('SELECT * FROM vw_buy_sell_pressure');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/transactions?page=1&limit=20&coin=BTC&type=buy&status=confirmed
router.get('/transactions', async (req, res) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;

    const filters = [];
    const params  = [];
    if (req.query.coin)   { filters.push('cryptocurrency = ?'); params.push(req.query.coin); }
    if (req.query.type)   { filters.push('transaction_type = ?'); params.push(req.query.type); }
    if (req.query.status) { filters.push('status = ?'); params.push(req.query.status); }
    if (req.query.wallet) { filters.push('wallet_address LIKE ?'); params.push(`%${req.query.wallet}%`); }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const [countRow] = await q(`SELECT COUNT(*) AS total FROM transactions ${where}`, params);
    const data = await q(
      `SELECT * FROM transactions ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data,
      pagination: {
        page, limit,
        total: countRow.total,
        pages: Math.ceil(countRow.total / limit),
      },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/insights/wallet/:address
router.get('/wallet/:address', async (req, res) => {
  try {
    const addr = req.params.address;

    const [profile] = await q(`
      SELECT
        wallet_address,
        COUNT(*)                       AS total_tx,
        COUNT(DISTINCT cryptocurrency) AS coins_traded,
        ROUND(SUM(total_value_usd),2)  AS total_volume,
        ROUND(AVG(total_value_usd),2)  AS avg_tx_value,
        ROUND(SUM(fee_usd),4)          AS total_fees,
        MIN(timestamp)                 AS first_tx,
        MAX(timestamp)                 AS last_tx,
        SUM(CASE WHEN transaction_type='buy'      THEN 1 ELSE 0 END) AS buys,
        SUM(CASE WHEN transaction_type='sell'     THEN 1 ELSE 0 END) AS sells,
        SUM(CASE WHEN transaction_type='transfer' THEN 1 ELSE 0 END) AS transfers
      FROM transactions
      WHERE wallet_address = ?
    `, [addr]);

    const breakdown = await q(`
      SELECT cryptocurrency, transaction_type,
             COUNT(*) AS count, ROUND(SUM(total_value_usd),2) AS volume
      FROM transactions WHERE wallet_address = ?
      GROUP BY cryptocurrency, transaction_type
    `, [addr]);

    res.json({ profile, breakdown });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
