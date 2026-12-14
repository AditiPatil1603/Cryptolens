import React, { useEffect, useState } from 'react';
import axios from 'axios';

const fmt = (n) =>
  n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` :
  n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` :
  `$${Number(n).toFixed(2)}`;

export default function SuspiciousPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/insights/suspicious')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading"><div className="spinner"/><span>Scanning transactions for suspicious activity...</span></div>
  );

  const getRisk = (count) => count >= 5 ? 'HIGH' : count >= 3 ? 'MEDIUM' : 'LOW';
  const getRiskColor = (count) => count >= 5 ? 'var(--red)' : count >= 3 ? 'var(--amber)' : 'var(--green)';
  const getRiskBg   = (count) => count >= 5 ? 'var(--red-lt)' : count >= 3 ? 'var(--amber-lt)' : 'var(--green-lt)';

  const filtered = filter === 'all' ? data
    : filter === 'high'   ? data.filter(d => d.rapid_tx_count >= 5)
    : filter === 'medium' ? data.filter(d => d.rapid_tx_count >= 3 && d.rapid_tx_count < 5)
    : data.filter(d => d.rapid_tx_count < 3);

  const highCount   = data.filter(d => d.rapid_tx_count >= 5).length;
  const mediumCount = data.filter(d => d.rapid_tx_count >= 3 && d.rapid_tx_count < 5).length;
  const lowCount    = data.filter(d => d.rapid_tx_count < 3).length;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">🚨 Suspicious Activity</div>
        <div className="page-sub">Wallets with multiple rapid transactions within 60 minutes — possible wash trading, bot activity, or layering</div>
      </div>

      {/* How it works */}
      <div className="card" style={{ borderLeft: '3px solid var(--accent)', background: 'var(--accent-lt)', borderRadius: '0 12px 12px 0' }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>🔍 Detection Method (SQL Self-Join)</div>
        <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>
          This analysis uses a <strong>SQL self-join</strong> on the transactions table: each row is joined with itself
          where the same wallet has another transaction within 60 minutes. Wallets with 2+ matches are flagged.
          This is a real-world AML (Anti Money Laundering) technique used by exchanges.
        </p>
        <code style={{ display: 'block', marginTop: 10, fontSize: 11, background: 'rgba(99,102,241,0.1)', padding: '8px 12px', borderRadius: 6, color: 'var(--accent)', lineHeight: 1.8 }}>
          SELECT t1.wallet_address, COUNT(t2.id) AS rapid_tx_count<br/>
          FROM transactions t1<br/>
          JOIN transactions t2 ON t1.wallet_address = t2.wallet_address<br/>
          &nbsp;&nbsp;AND t2.timestamp BETWEEN t1.timestamp AND t1.timestamp + INTERVAL 60 MINUTE<br/>
          GROUP BY t1.wallet_address HAVING rapid_tx_count &gt;= 2
        </code>
      </div>

      {/* Risk Summary Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 20 }}>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--red)' }}>
          <div className="stat-label"><span style={{ color: 'var(--red)' }}>●</span> High Risk</div>
          <div className="stat-value" style={{ color: 'var(--red)' }}>{highCount}</div>
          <div className="stat-sub">5+ rapid transactions</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <div className="stat-label"><span style={{ color: 'var(--amber)' }}>●</span> Medium Risk</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>{mediumCount}</div>
          <div className="stat-sub">3–4 rapid transactions</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--green)' }}>
          <div className="stat-label"><span style={{ color: 'var(--green)' }}>●</span> Low Risk</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{lowCount}</div>
          <div className="stat-sub">2 rapid transactions</div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <div className="empty-title">No suspicious activity detected</div>
          <p>No wallets with rapid back-to-back transactions found in the dataset.</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Flagged Wallets</div>
              <div className="card-sub">{filtered.length} of {data.length} shown</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['all','high','medium','low'].map(f => (
                <button key={f}
                  className={`btn ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '5px 12px', fontSize: 12, textTransform: 'capitalize' }}
                  onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Wallet Address</th>
                  <th>Cryptocurrency</th>
                  <th>Rapid Tx Count</th>
                  <th>Window Start</th>
                  <th>Window End</th>
                  <th>Window Volume</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{i + 1}</td>
                    <td>
                      <span className="wallet-addr">
                        {r.wallet_address.slice(0,8)}...{r.wallet_address.slice(-6)}
                      </span>
                    </td>
                    <td><span className="coin-tag">{r.cryptocurrency}</span></td>
                    <td>
                      <span style={{
                        fontFamily: 'Space Grotesk',
                        fontWeight: 700,
                        fontSize: 16,
                        color: getRiskColor(r.rapid_tx_count)
                      }}>
                        {r.rapid_tx_count}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-3)', marginLeft: 4 }}>txs</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{r.window_start?.slice(0,16)}</td>
                    <td style={{ fontSize: 12 }}>{r.window_end?.slice(0,16)}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(r.window_volume_usd)}</td>
                    <td>
                      <span className="badge" style={{
                        background: getRiskBg(r.rapid_tx_count),
                        color: getRiskColor(r.rapid_tx_count)
                      }}>
                        {getRisk(r.rapid_tx_count)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
