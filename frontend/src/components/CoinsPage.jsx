import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';

const fmt = (n) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Number(n).toFixed(2)}`;

export default function CoinsPage() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/insights/coins')
      .then(r => setCoins(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading coin data...</span></div>;

  const radarData = coins.slice(0, 6).map(c => ({
    coin: c.cryptocurrency,
    'Tx Count': Math.round(c.tx_count / Math.max(...coins.map(x => x.tx_count)) * 100),
    'Volume':   Math.round(c.total_volume_usd / Math.max(...coins.map(x => x.total_volume_usd)) * 100),
    'Avg Value':Math.round(c.avg_value_usd / Math.max(...coins.map(x => x.avg_value_usd)) * 100),
    'Buy %':    Math.round(c.buy_percentage),
  }));

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Coin Analysis</div>
        <div className="page-sub">Performance breakdown of each cryptocurrency</div>
      </div>

      {/* Volume Bar Chart */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">Total Volume by Cryptocurrency</div><div className="card-sub">Confirmed transactions only</div></div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={coins}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
            <XAxis dataKey="cryptocurrency" tick={{ fontSize: 12, fontWeight: 600 }}/>
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`}/>
            <Tooltip formatter={(v) => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
            <Bar dataKey="total_volume_usd" name="Volume (USD)" fill="#6366f1" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Transaction Count</div><div className="card-sub">By cryptocurrency</div></div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={coins}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="cryptocurrency" tick={{ fontSize: 11 }}/>
              <YAxis tick={{ fontSize: 11 }}/>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Bar dataKey="buy_count"  name="Buy"  fill="#10b981" radius={[3,3,0,0]}/>
              <Bar dataKey="sell_count" name="Sell" fill="#ef4444" radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Coin Performance Radar</div><div className="card-sub">Normalized 0–100 scores</div></div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData.slice(0,1)}>
              <PolarGrid stroke="var(--border)"/>
              <PolarAngleAxis dataKey="coin" tick={{ fontSize: 11 }}/>
              {Object.keys(radarData[0] || {}).filter(k => k !== 'coin').map((key, i) => (
                <Radar key={key} name={key} dataKey={key}
                  stroke={['#6366f1','#10b981','#f59e0b','#ef4444'][i]}
                  fill={['#6366f1','#10b981','#f59e0b','#ef4444'][i]}
                  fillOpacity={0.1}/>
              ))}
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Legend iconSize={8}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Table */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">All Coins — Detailed Breakdown</div><div className="card-sub">SQL: vw_coin_performance</div></div>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Coin</th><th>Network</th><th>Total Volume</th>
                <th>Tx Count</th><th>Avg Value</th><th>Avg Price</th>
                <th>Buy %</th><th>Buys</th><th>Sells</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((c, i) => (
                <tr key={c.cryptocurrency}>
                  <td style={{ color: 'var(--text-3)', fontSize: 12 }}>{i+1}</td>
                  <td><span className="coin-tag">{c.cryptocurrency}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-2)' }}>{c.network}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(c.total_volume_usd)}</td>
                  <td>{Number(c.tx_count).toLocaleString()}</td>
                  <td>{fmt(c.avg_value_usd)}</td>
                  <td>{fmt(c.avg_price_usd)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 5, background: 'var(--border)', borderRadius: 3 }}>
                        <div style={{ width: `${c.buy_percentage}%`, height: '100%', background: c.buy_percentage > 50 ? 'var(--green)' : 'var(--red)', borderRadius: 3 }}/>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: c.buy_percentage > 50 ? 'var(--green)' : 'var(--red)' }}>
                        {c.buy_percentage}%
                      </span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--green)', fontWeight: 500 }}>{c.buy_count}</td>
                  <td style={{ color: 'var(--red)', fontWeight: 500 }}>{c.sell_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
