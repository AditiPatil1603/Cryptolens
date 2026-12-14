import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const API = '/api/insights';
const fmt = (n) => n >= 1e9 ? `$${(n/1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Number(n).toFixed(2)}`;
const fmtN = (n) => Number(n).toLocaleString();
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#06b6d4','#f97316','#14b8a6','#ec4899'];

export default function Dashboard() {
  const [summary,   setSummary]  = useState(null);
  const [daily,     setDaily]    = useState([]);
  const [coins,     setCoins]    = useState([]);
  const [pressure,  setPressure] = useState([]);
  const [hourly,    setHourly]   = useState([]);
  const [loading,   setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/summary`),
      axios.get(`${API}/daily`),
      axios.get(`${API}/coins`),
      axios.get(`${API}/pressure`),
      axios.get(`${API}/hourly`),
    ]).then(([s, d, c, p, h]) => {
      setSummary(s.data);
      setDaily(d.data.slice(-60));
      setCoins(c.data.slice(0, 10));
      setPressure(p.data);
      setHourly(h.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading analytics...</span></div>;

  if (!summary || !summary.total_transactions) return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-sub">Overview of all cryptocurrency transactions</div>
      </div>
      <div className="empty-state">
        <div className="empty-icon">📂</div>
        <div className="empty-title">No data yet</div>
        <p>Go to <strong>Upload Data</strong> and upload the CSV file to see analytics.</p>
      </div>
    </div>
  );

  const successRate = summary.total_transactions > 0
    ? ((summary.confirmed_count / summary.total_transactions) * 100).toFixed(1)
    : 0;

  const STATS = [
    { label: 'Total Transactions', value: fmtN(summary.total_transactions), icon: '🔄', sub: `${successRate}% confirmed` },
    { label: 'Total Volume',       value: fmt(summary.total_volume_usd),    icon: '💰', sub: `Avg: ${fmt(summary.avg_transaction_usd)}` },
    { label: 'Unique Wallets',     value: fmtN(summary.unique_wallets),     icon: '👛', sub: 'Active addresses' },
    { label: 'Coins Traded',       value: summary.coins_traded,             icon: '🪙', sub: 'Different assets' },
    { label: 'Total Fees',         value: fmt(summary.total_fees_collected), icon: '💸', sub: 'Network fees paid' },
    { label: 'Largest TX',         value: fmt(summary.largest_transaction_usd), icon: '🐋', sub: 'Single transaction' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-sub">Overview of all cryptocurrency transactions</div>
      </div>

      {/* Summary Stats */}
      <div className="stat-grid">
        {STATS.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label"><span className="stat-icon">{s.icon}</span>{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="two-col" style={{ marginBottom: 20 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Confirmed', count: summary.confirmed_count, color: 'var(--green)', bg: 'var(--green-lt)' },
              { label: 'Pending',   count: summary.pending_count,   color: 'var(--amber)', bg: 'var(--amber-lt)' },
              { label: 'Failed',    count: summary.failed_count,    color: 'var(--red)',   bg: 'var(--red-lt)' },
            ].map(s => (
              <div key={s.label} style={{ flex:1, background: s.bg, borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '.06em' }}>{s.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Space Grotesk', color: 'var(--text-1)', marginTop: 4 }}>{fmtN(s.count)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Coin Pie Chart */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Volume by Coin</div><div className="card-sub">Top 5 coins</div></div>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={coins.slice(0,5)} dataKey="total_volume_usd" nameKey="cryptocurrency"
                cx="50%" cy="50%" outerRadius={55} innerRadius={28}>
                {coins.slice(0,5).map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{fontSize:12}}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Volume Chart */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">Daily Transaction Volume</div><div className="card-sub">Last 60 days · confirmed transactions</div></div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={daily}>
            <defs>
              <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="trade_date" tick={{ fontSize: 11 }} tickFormatter={d => d?.slice(5)}/>
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`}/>
            <Tooltip formatter={(v) => [fmt(v), 'Volume']} labelStyle={{ fontSize: 12 }} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }}/>
            <Area type="monotone" dataKey="daily_volume_usd" stroke="#6366f1" strokeWidth={2} fill="url(#volGrad)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="two-col">
        {/* Buy/Sell Pressure */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Buy vs Sell Pressure</div><div className="card-sub">Volume by type per coin</div></div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pressure} layout="vertical" barSize={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`}/>
              <YAxis dataKey="cryptocurrency" type="category" tick={{ fontSize: 12, fontWeight: 600 }} width={45}/>
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Legend iconType="circle" iconSize={8}/>
              <Bar dataKey="buy_volume_usd"  name="Buy"  fill="#10b981" radius={[0,3,3,0]}/>
              <Bar dataKey="sell_volume_usd" name="Sell" fill="#ef4444" radius={[0,3,3,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly Heatmap */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Hourly Activity</div><div className="card-sub">Transaction count by hour</div></div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={hourly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="hour_of_day" tick={{ fontSize: 11 }} tickFormatter={h => `${h}:00`}/>
              <YAxis tick={{ fontSize: 11 }}/>
              <Tooltip labelFormatter={h => `${h}:00`} contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Bar dataKey="tx_count" name="Transactions" fill="#6366f1" radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
