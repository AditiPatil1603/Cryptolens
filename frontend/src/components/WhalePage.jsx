import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';

const fmt = (n) =>
  n >= 1e9 ? `$${(n/1e9).toFixed(2)}B` :
  n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` :
  n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` :
  `$${Number(n).toFixed(2)}`;

const COLORS = ['#6366f1','#8b5cf6','#3b82f6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316'];

export default function WhalePage() {
  const [whales, setWhales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [walletDetail, setWalletDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/insights/whales')
      .then(r => setWhales(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const loadWallet = async (addr) => {
    if (selected === addr) { setSelected(null); setWalletDetail(null); return; }
    setSelected(addr);
    setDetailLoading(true);
    try {
      const r = await axios.get(`/api/insights/wallet/${addr}`);
      setWalletDetail(r.data);
    } catch(e) { console.error(e); }
    finally { setDetailLoading(false); }
  };

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading whale data...</span></div>;

  const top10 = whales.slice(0, 10);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">🐋 Whale Wallets</div>
        <div className="page-sub">Top 20 wallets ranked by total trading volume · SQL: vw_whale_wallets</div>
      </div>

      {/* Top 10 Bar Chart */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Top 10 Wallets by Volume</div>
            <div className="card-sub">Click a bar to drill into wallet details</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={top10} onClick={(e) => e?.activePayload && loadWallet(e.activePayload[0]?.payload?.wallet_address)}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
            <XAxis dataKey="wallet_address" tick={{ fontSize: 10 }}
              tickFormatter={v => v.slice(0,6) + '...' + v.slice(-3)}/>
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`}/>
            <Tooltip
              formatter={(v) => [fmt(v), 'Total Volume']}
              labelFormatter={v => `Wallet: ${v.slice(0,10)}...`}
              contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
            <Bar dataKey="total_volume_usd" name="Volume" radius={[5,5,0,0]} cursor="pointer">
              {top10.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Wallet Detail Panel */}
      {selected && (
        <div className="card" style={{ borderColor: 'var(--accent)', borderWidth: 2 }}>
          {detailLoading ? (
            <div className="loading"><div className="spinner"/><span>Loading wallet details...</span></div>
          ) : walletDetail?.profile ? (
            <>
              <div className="card-header">
                <div>
                  <div className="card-title">Wallet Deep Dive</div>
                  <div className="card-sub" style={{ fontFamily: 'monospace', fontSize: 12 }}>{selected}</div>
                </div>
                <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => { setSelected(null); setWalletDetail(null); }}>✕ Close</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 12, marginBottom: 16 }}>
                {[
                  { label: 'Total Volume',  val: fmt(walletDetail.profile.total_volume),  color: 'var(--accent)' },
                  { label: 'Total Txs',     val: walletDetail.profile.total_tx,           color: 'var(--text-1)' },
                  { label: 'Coins Traded',  val: walletDetail.profile.coins_traded,       color: 'var(--text-1)' },
                  { label: 'Avg TX Value',  val: fmt(walletDetail.profile.avg_tx_value),  color: 'var(--green)' },
                  { label: 'Total Fees',    val: fmt(walletDetail.profile.total_fees),    color: 'var(--red)' },
                  { label: 'Buys',          val: walletDetail.profile.buys,               color: 'var(--green)' },
                  { label: 'Sells',         val: walletDetail.profile.sells,              color: 'var(--red)' },
                  { label: 'Transfers',     val: walletDetail.profile.transfers,          color: 'var(--blue)' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{s.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', color: s.color }}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                Active: {walletDetail.profile.first_tx?.slice(0,10)} → {walletDetail.profile.last_tx?.slice(0,10)}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Full Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">All Top Wallets</div>
            <div className="card-sub">Click any row to see wallet details</div>
          </div>
          <span className="badge badge-whale">{whales.length} wallets</span>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Wallet Address</th>
                <th>Total Volume</th>
                <th>Tx Count</th>
                <th>Coins Used</th>
                <th>Largest TX</th>
                <th>Avg TX</th>
                <th>Total Fees</th>
                <th>First Seen</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {whales.map((w, i) => (
                <tr
                  key={w.wallet_address}
                  style={{ cursor: 'pointer', background: selected === w.wallet_address ? 'var(--accent-lt)' : undefined }}
                  onClick={() => loadWallet(w.wallet_address)}
                >
                  <td style={{ color: 'var(--text-3)', fontSize: 12, fontWeight: 600 }}>{i + 1}</td>
                  <td>
                    <span className="wallet-addr">{w.wallet_address.slice(0,8)}...{w.wallet_address.slice(-6)}</span>
                    {i < 3 && <span className="badge badge-whale" style={{ marginLeft: 6 }}>🐋 Whale</span>}
                    {i >= 3 && i < 8 && <span className="badge badge-buy" style={{ marginLeft: 6 }}>Active</span>}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{fmt(w.total_volume_usd)}</td>
                  <td>{Number(w.tx_count).toLocaleString()}</td>
                  <td>
                    <span style={{ background: 'var(--accent-lt)', color: 'var(--accent)', borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 600 }}>
                      {w.coins_used}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{fmt(w.largest_single_tx)}</td>
                  <td>{fmt(w.avg_tx_value)}</td>
                  <td style={{ color: 'var(--text-3)', fontSize: 12 }}>${Number(w.total_fees_paid).toFixed(4)}</td>
                  <td style={{ fontSize: 11, color: 'var(--text-3)' }}>{w.first_seen?.slice(0,10)}</td>
                  <td style={{ fontSize: 11, color: 'var(--text-3)' }}>{w.last_seen?.slice(0,10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
