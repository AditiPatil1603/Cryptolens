import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#06b6d4','#f97316','#14b8a6','#ec4899'];

export default function FeesPage() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/insights/fees')
      .then(r => setFees(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading fee data...</span></div>;

  const totalFees = fees.reduce((s, r) => s + parseFloat(r.total_fees_usd || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">💸 Network Fees Analysis</div>
        <div className="page-sub">Transaction fees by blockchain network · SQL: vw_network_fees</div>
      </div>

      {/* Total Fees Stat */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">💰 Total Fees Collected</div>
          <div className="stat-value">${totalFees.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          <div className="stat-sub">Across all networks</div>
        </div>
        {fees.slice(0, 3).map(f => (
          <div className="stat-card" key={f.network}>
            <div className="stat-label">⛓️ {f.network}</div>
            <div className="stat-value" style={{ fontSize: 18 }}>${Number(f.avg_fee_usd).toFixed(4)}</div>
            <div className="stat-sub">avg fee per tx</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Average Fee Bar Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Average Fee per Transaction</div>
              <div className="card-sub">By network (USD)</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={fees}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="network" tick={{ fontSize: 10 }}
                tickFormatter={v => v.length > 8 ? v.slice(0,8)+'...' : v}/>
              <YAxis tick={{ fontSize: 11 }}/>
              <Tooltip
                formatter={(v) => [`$${Number(v).toFixed(4)}`, 'Avg Fee']}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Bar dataKey="avg_fee_usd" name="Avg Fee (USD)" radius={[5,5,0,0]}>
                {fees.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Total Fees Pie */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Total Fees Share</div>
              <div className="card-sub">Which network earns most fees</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={fees}
                dataKey="total_fees_usd"
                nameKey="network"
                cx="50%" cy="50%"
                outerRadius={75}
                innerRadius={35}
              >
                {fees.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Tooltip
                formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Total Fees']}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: 11 }}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fee % Bar */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Average Fee as % of Transaction Value</div>
            <div className="card-sub">Lower % = more cost-efficient network</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={fees} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
            <XAxis type="number" tick={{ fontSize: 11 }}
              tickFormatter={v => `${v}%`}/>
            <YAxis dataKey="network" type="category" tick={{ fontSize: 11 }} width={85}/>
            <Tooltip
              formatter={(v) => [`${v}%`, 'Fee Percentage']}
              contentStyle={{ fontSize: 12, borderRadius: 8 }}/>
            <Bar dataKey="avg_fee_pct" name="Avg Fee %" radius={[0,5,5,0]}>
              {fees.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Full Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Complete Network Fee Breakdown</div>
            <div className="card-sub">SQL: vw_network_fees · confirmed transactions only</div>
          </div>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Network</th>
                <th>Tx Count</th>
                <th>Total Fees</th>
                <th>Avg Fee</th>
                <th>Max Fee</th>
                <th>Avg Fee %</th>
                <th>Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((r) => {
                const feePct = parseFloat(r.avg_fee_pct);
                const efficiency = feePct < 0.05 ? 'Excellent' : feePct < 0.2 ? 'Good' : feePct < 0.5 ? 'Fair' : 'Expensive';
                const effColor   = feePct < 0.05 ? 'var(--green)' : feePct < 0.2 ? 'var(--blue)' : feePct < 0.5 ? 'var(--amber)' : 'var(--red)';
                const effBg      = feePct < 0.05 ? 'var(--green-lt)' : feePct < 0.2 ? 'var(--blue-lt)' : feePct < 0.5 ? 'var(--amber-lt)' : 'var(--red-lt)';
                return (
                  <tr key={r.network}>
                    <td style={{ fontWeight: 600 }}>{r.network}</td>
                    <td>{Number(r.tx_count).toLocaleString()}</td>
                    <td style={{ fontWeight: 600 }}>${Number(r.total_fees_usd).toFixed(2)}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>${Number(r.avg_fee_usd).toFixed(4)}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>${Number(r.max_fee_usd).toFixed(4)}</td>
                    <td style={{ color: 'var(--amber)', fontWeight: 600 }}>{r.avg_fee_pct}%</td>
                    <td>
                      <span className="badge" style={{ background: effBg, color: effColor }}>{efficiency}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
