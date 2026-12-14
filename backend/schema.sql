-- =====================================================
-- CryptoLens: Cryptocurrency Transaction Analysis
-- Database Schema + Insightful SQL Queries
-- =====================================================

CREATE DATABASE IF NOT EXISTS cryptolens;
USE cryptolens;

-- ─────────────────────────────────────────────
-- MAIN TABLE: All crypto transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id   VARCHAR(64) UNIQUE NOT NULL,
    timestamp        DATETIME NOT NULL,
    wallet_address   VARCHAR(64) NOT NULL,
    transaction_type ENUM('buy','sell','transfer') NOT NULL,
    cryptocurrency   VARCHAR(10) NOT NULL,
    amount           DECIMAL(20,6) NOT NULL,
    price_usd        DECIMAL(20,2) NOT NULL,
    total_value_usd  DECIMAL(20,2) NOT NULL,
    fee_usd          DECIMAL(12,4) NOT NULL DEFAULT 0,
    status           ENUM('confirmed','pending','failed') NOT NULL DEFAULT 'confirmed',
    network          VARCHAR(30) NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_wallet    (wallet_address),
    INDEX idx_timestamp (timestamp),
    INDEX idx_coin      (cryptocurrency),
    INDEX idx_status    (status),
    INDEX idx_type      (transaction_type)
);

-- ─────────────────────────────────────────────
-- INSIGHT 1: Summary Statistics View
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_summary AS
SELECT
    COUNT(*)                                              AS total_transactions,
    COUNT(DISTINCT wallet_address)                        AS unique_wallets,
    COUNT(DISTINCT cryptocurrency)                        AS coins_traded,
    ROUND(SUM(total_value_usd), 2)                        AS total_volume_usd,
    ROUND(AVG(total_value_usd), 2)                        AS avg_transaction_usd,
    ROUND(MAX(total_value_usd), 2)                        AS largest_transaction_usd,
    ROUND(SUM(fee_usd), 2)                                AS total_fees_collected,
    SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_count,
    SUM(CASE WHEN status = 'failed'    THEN 1 ELSE 0 END) AS failed_count,
    SUM(CASE WHEN status = 'pending'   THEN 1 ELSE 0 END) AS pending_count
FROM transactions;

-- ─────────────────────────────────────────────
-- INSIGHT 2: Coin Performance (Volume + Count)
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_coin_performance AS
SELECT
    cryptocurrency,
    network,
    COUNT(*)                                                       AS tx_count,
    ROUND(SUM(total_value_usd), 2)                                 AS total_volume_usd,
    ROUND(AVG(total_value_usd), 2)                                 AS avg_value_usd,
    ROUND(AVG(price_usd), 2)                                       AS avg_price_usd,
    SUM(CASE WHEN transaction_type = 'buy'  THEN 1 ELSE 0 END)    AS buy_count,
    SUM(CASE WHEN transaction_type = 'sell' THEN 1 ELSE 0 END)    AS sell_count,
    ROUND(
      SUM(CASE WHEN transaction_type = 'buy'  THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1
    )                                                              AS buy_percentage
FROM transactions
WHERE status = 'confirmed'
GROUP BY cryptocurrency, network
ORDER BY total_volume_usd DESC;

-- ─────────────────────────────────────────────
-- INSIGHT 3: Top Wallets — Whale Detection
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_whale_wallets AS
SELECT
    wallet_address,
    COUNT(*)                           AS tx_count,
    COUNT(DISTINCT cryptocurrency)     AS coins_used,
    ROUND(SUM(total_value_usd), 2)     AS total_volume_usd,
    ROUND(MAX(total_value_usd), 2)     AS largest_single_tx,
    ROUND(AVG(total_value_usd), 2)     AS avg_tx_value,
    ROUND(SUM(fee_usd), 4)             AS total_fees_paid,
    MIN(timestamp)                     AS first_seen,
    MAX(timestamp)                     AS last_seen
FROM transactions
WHERE status = 'confirmed'
GROUP BY wallet_address
ORDER BY total_volume_usd DESC
LIMIT 20;

-- ─────────────────────────────────────────────
-- INSIGHT 4: Daily Transaction Trends
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_daily_trends AS
SELECT
    DATE(timestamp)                 AS trade_date,
    COUNT(*)                        AS tx_count,
    COUNT(DISTINCT wallet_address)  AS active_wallets,
    ROUND(SUM(total_value_usd), 2)  AS daily_volume_usd,
    ROUND(AVG(total_value_usd), 2)  AS avg_tx_value
FROM transactions
WHERE status = 'confirmed'
GROUP BY DATE(timestamp)
ORDER BY trade_date;

-- ─────────────────────────────────────────────
-- INSIGHT 5: Monthly Volume Aggregation
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_monthly_volume AS
SELECT
    DATE_FORMAT(timestamp, '%Y-%m')  AS month,
    cryptocurrency,
    COUNT(*)                         AS tx_count,
    ROUND(SUM(total_value_usd), 2)   AS monthly_volume_usd
FROM transactions
WHERE status = 'confirmed'
GROUP BY DATE_FORMAT(timestamp, '%Y-%m'), cryptocurrency
ORDER BY month, monthly_volume_usd DESC;

-- ─────────────────────────────────────────────
-- INSIGHT 6: Suspicious Activity Detection
-- Wallets with 3+ transactions within 60 minutes
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_suspicious_activity AS
SELECT
    t1.wallet_address,
    t1.cryptocurrency,
    COUNT(DISTINCT t2.transaction_id) AS rapid_tx_count,
    MIN(t1.timestamp)                 AS window_start,
    MAX(t2.timestamp)                 AS window_end,
    ROUND(SUM(t2.total_value_usd), 2) AS window_volume_usd
FROM transactions t1
JOIN transactions t2
    ON  t1.wallet_address = t2.wallet_address
    AND t2.timestamp BETWEEN t1.timestamp AND DATE_ADD(t1.timestamp, INTERVAL 60 MINUTE)
    AND t1.transaction_id <> t2.transaction_id
GROUP BY t1.wallet_address, t1.cryptocurrency
HAVING rapid_tx_count >= 2
ORDER BY window_volume_usd DESC
LIMIT 50;

-- ─────────────────────────────────────────────
-- INSIGHT 7: Network Fee Analysis
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_network_fees AS
SELECT
    network,
    COUNT(*)                           AS tx_count,
    ROUND(SUM(fee_usd), 2)             AS total_fees_usd,
    ROUND(AVG(fee_usd), 4)             AS avg_fee_usd,
    ROUND(MAX(fee_usd), 4)             AS max_fee_usd,
    ROUND(AVG(fee_usd / NULLIF(total_value_usd,0)) * 100, 4) AS avg_fee_pct
FROM transactions
WHERE status = 'confirmed'
GROUP BY network
ORDER BY total_fees_usd DESC;

-- ─────────────────────────────────────────────
-- INSIGHT 8: Hourly Activity Pattern
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_hourly_pattern AS
SELECT
    HOUR(timestamp)                AS hour_of_day,
    COUNT(*)                       AS tx_count,
    ROUND(SUM(total_value_usd),2)  AS volume_usd,
    ROUND(AVG(total_value_usd),2)  AS avg_value_usd
FROM transactions
WHERE status = 'confirmed'
GROUP BY HOUR(timestamp)
ORDER BY hour_of_day;

-- ─────────────────────────────────────────────
-- INSIGHT 9: Buy vs Sell Pressure per Coin
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_buy_sell_pressure AS
SELECT
    cryptocurrency,
    ROUND(SUM(CASE WHEN transaction_type='buy'  THEN total_value_usd ELSE 0 END),2) AS buy_volume_usd,
    ROUND(SUM(CASE WHEN transaction_type='sell' THEN total_value_usd ELSE 0 END),2) AS sell_volume_usd,
    ROUND(SUM(CASE WHEN transaction_type='buy'  THEN total_value_usd ELSE 0 END)
        - SUM(CASE WHEN transaction_type='sell' THEN total_value_usd ELSE 0 END),2) AS net_pressure_usd,
    CASE
        WHEN SUM(CASE WHEN transaction_type='buy' THEN total_value_usd ELSE 0 END)
           > SUM(CASE WHEN transaction_type='sell' THEN total_value_usd ELSE 0 END)
        THEN 'BULLISH' ELSE 'BEARISH'
    END AS market_signal
FROM transactions
WHERE status = 'confirmed'
GROUP BY cryptocurrency
ORDER BY net_pressure_usd DESC;

-- ─────────────────────────────────────────────
-- INSIGHT 10: Transaction Status Breakdown
-- ─────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_status_breakdown AS
SELECT
    cryptocurrency,
    status,
    COUNT(*)                         AS count,
    ROUND(SUM(total_value_usd), 2)   AS value_usd,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (PARTITION BY cryptocurrency), 1) AS pct_of_coin
FROM transactions
GROUP BY cryptocurrency, status
ORDER BY cryptocurrency, status;
