# 🔍 CryptoLens — Cryptocurrency Transaction Analytics Platform

A full-stack web application for analyzing cryptocurrency transactions using **MySQL (SQL-core)**, **Node.js/Express**, and **React**.
Built as a resume-quality portfolio project for Data Analyst roles.

---

## 📁 Project Structure

```
cryptolens/
│
├── backend/                        ← Node.js + Express API Server
│   ├── server.js                   ← Main server entry point
│   ├── db.js                       ← MySQL database connection
│   ├── package.json                ← Backend dependencies
│   ├── .env                        ← Database credentials (edit this!)
│   ├── schema.sql                  ← All SQL tables + 10 Views
│   ├── uploads/                    ← Temp folder for uploaded CSVs
│   └── routes/
│       ├── upload.js               ← CSV upload + MySQL batch insert
│       └── insights.js             ← All 10 SQL analytics endpoints
│
├── frontend/                       ← React App
│   ├── package.json                ← Frontend dependencies
│   ├── public/
│   │   └── index.html              ← App HTML shell
│   └── src/
│       ├── index.js                ← React entry point
│       ├── index.css               ← Global light-theme styles
│       ├── App.jsx                 ← Sidebar layout + page routing
│       └── components/
│           ├── Dashboard.jsx       ← Main overview + 4 charts
│           ├── UploadPage.jsx      ← Drag & drop CSV upload
│           ├── CoinsPage.jsx       ← Per-coin performance analysis
│           ├── WhalePage.jsx       ← Top wallets + click drill-down
│           ├── SuspiciousPage.jsx  ← Rapid-TX fraud detection
│           ├── TransactionsPage.jsx← Full table + filter + pagination
│           └── FeesPage.jsx        ← Network fee comparison
│
└── dataset/
    └── crypto_transactions.csv     ← 1,500 realistic sample transactions
```

---

## 🗄️ SQL Design — Core of the Project

The entire analytics layer is powered by **10 SQL Views** in `backend/schema.sql`.
0
| View Name               | What it does                                     | SQL Technique Used         |
|-------------------------|--------------------------------------------------|----------------------------|
| `vw_summary`            | Total volume, wallet count, fee totals           | Aggregation, CASE WHEN     |
| `vw_coin_performance`   | Per-coin volume, buy %, avg price                | GROUP BY, conditional SUM  |
| `vw_whale_wallets`      | Top 20 wallets by total volume                   | GROUP BY, ORDER BY, LIMIT  |
| `vw_daily_trends`       | Daily volume and active wallets                  | DATE(), GROUP BY           |
| `vw_monthly_volume`     | Month-over-month volume per coin                 | DATE_FORMAT(), GROUP BY    |
| `vw_suspicious_activity`| Rapid back-to-back transactions (fraud flag)     | **SELF JOIN**, HAVING      |
| `vw_network_fees`       | Fee comparison across blockchains                | AVG, SUM, GROUP BY         |
| `vw_hourly_pattern`     | Activity heatmap by hour of day                  | HOUR(), GROUP BY           |
| `vw_buy_sell_pressure`  | Net buying vs selling per coin (market signal)   | Conditional SUM, CASE WHEN |
| `vw_status_breakdown`   | Confirmed/pending/failed per coin                | Window function OVER()     |

---

## 🛠️ Prerequisites — What You Need to Install

### 1. Install Node.js
- Go to: https://nodejs.org/
- Download **LTS version** (e.g., 20.x)
- Install it (just click Next, Next, Finish)
- **Verify:** Open Command Prompt / Terminal and type:
  ```
  node --version
  ```
  You should see something like `v20.11.0`

### 2. Install MySQL
- Go to: https://dev.mysql.com/downloads/installer/
- Download **MySQL Installer** (Community edition, free)
- During install, choose **Developer Default**
- Set a **root password** — remember it! (e.g., `root123`)
- **Verify:** Open MySQL Workbench → Connect → should open without error

---

## 🚀 Step-by-Step Setup Guide

### STEP 1 — Download/Clone the Project

If you have the ZIP file, extract it to a folder like:
```
C:\Users\YourName\Desktop\cryptolens\
```

### STEP 2 — Create the Database in MySQL

**Option A — Using MySQL Workbench (Easier for Beginners)**
1. Open **MySQL Workbench**
2. Click the connection (usually "Local instance MySQL")
3. Enter your root password
4. Go to **File → Open SQL Script**
5. Browse to `cryptolens/backend/schema.sql` and open it
6. Click the **⚡ (lightning bolt)** button to run it
7. You should see `cryptolens` appear in the left panel under Schemas

**Option B — Using Command Prompt / Terminal**
```bash
# Windows:
mysql -u root -p < C:\path\to\cryptolens\backend\schema.sql

# Mac/Linux:
mysql -u root -p < /path/to/cryptolens/backend/schema.sql
```

### STEP 3 — Configure Backend Database Password

1. Open the file `cryptolens/backend/.env` in **Notepad** or any text editor
2. Change `your_mysql_password` to your actual MySQL root password:
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=root123       ← put your password here
   DB_NAME=cryptolens
   PORT=5000
   ```
3. Save the file

### STEP 4 — Install and Start the Backend

Open **Command Prompt** (Windows) or **Terminal** (Mac/Linux):
```bash
# Navigate to the backend folder
cd C:\Users\YourName\Desktop\cryptolens\backend

# Install all dependencies (only needed once)
npm install

# Start the backend server
npm run dev
```

You should see:
```
✅ MySQL connected successfully
🚀 CryptoLens Backend running on http://localhost:5000
```

**Keep this terminal window open!**

### STEP 5 — Install and Start the Frontend

Open a **new** Command Prompt / Terminal window:
```bash
# Navigate to the frontend folder
cd C:\Users\YourName\Desktop\cryptolens\frontend

# Install all dependencies (only needed once)
npm install

# Start the React app
npm start
```

Your browser will automatically open: **http://localhost:3000**

### STEP 6 — Upload the Sample Dataset

1. In the browser, click **"Upload Data"** in the sidebar
2. Click the upload area (or drag & drop)
3. Select the file: `cryptolens/dataset/crypto_transactions.csv`
4. Wait for the success message: **"Upload Successful! 1500 inserted"**
5. Click **"Dashboard"** in the sidebar — all charts will appear! 🎉

---

## 📊 Features & Pages

| Page | What You'll See |
|------|----------------|
| **Dashboard** | Summary stats, daily volume chart, buy/sell pressure, hourly heatmap |
| **Upload Data** | Drag & drop CSV upload with column validation |
| **Coin Analysis** | Volume per coin, transaction count, buy %, avg price |
| **Whale Wallets** | Top 20 wallets by volume — click any row for drill-down |
| **Suspicious Activity** | Fraud detection with risk levels (HIGH/MEDIUM/LOW) |
| **Transactions** | Full searchable table with pagination and multi-filters |
| **Network Fees** | Fee comparison across Bitcoin, Ethereum, Solana etc. |

---

## 🔧 Troubleshooting

### "MySQL connection failed"
- Make sure MySQL service is running
  - Windows: Search "Services" → MySQL → Start
  - Mac: `sudo brew services start mysql`
- Double check the password in `.env`

### "npm: command not found"
- Node.js is not installed or not in PATH
- Reinstall Node.js from https://nodejs.org

### Frontend shows blank page or errors
- Make sure the backend is running on port 5000 first
- Check that you ran `npm install` in the frontend folder

### Port 5000 already in use
- Change `PORT=5000` to `PORT=5001` in `.env`
- And update `frontend/package.json` → `"proxy": "http://localhost:5001"`

---

## 💼 Resume Description

**CryptoLens — Cryptocurrency Transaction Analytics Platform**
*Tech Stack: MySQL · Node.js · Express.js · React.js · Recharts*

- Designed and built a full-stack analytics dashboard to analyze 1,500+ cryptocurrency transactions across 10 coins and 6 blockchain networks
- Authored **10 optimized SQL Views** including self-join fraud detection, window functions for status breakdown, and aggregation queries for whale wallet identification
- Implemented batch CSV upload (500 rows/batch) with `INSERT IGNORE` for duplicate prevention and column validation
- Built 7 interactive React pages with Recharts visualizations including area charts, radar charts, and heatmaps
- Designed RESTful API with Express.js featuring pagination, multi-field filtering, and wallet-level drill-down analytics
