import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const fmt = (n) =>
  n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` :
  n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` :
  `$${Number(n).toFixed(2)}`;

const COINS    = ['BTC','ETH','USDT','BNB','SOL','XRP','DOGE','ADA','AVAX','MATIC'];
const TYPES    = ['buy','sell','transfer'];
const STATUSES = ['confirmed','pending','failed'];

export default function TransactionsPage() {
  const [data,       setData]       = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [filters,    setFilters]    = useState({ coin: '', type: '', status: '' });

  const fetchData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (filters.coin)   params.append('coin',   filters.coin);
    if (filters.type)   params.append('type',   filters.type);
    if (filters.status) params.append('status', filters.status);
    if (search)         params.append('wallet', search);

    axios.get(`/api/insights/transactions?${params.toString()}`)
      .then(r => {
        setData(r.data.data || []);
        setPagination(r.data.pagination || {});
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, filters, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: f[key] === val ? '' : val }));
    setPage(1);
  };

  const clearAll = () => {
    setFilters({ coin: '', type: '', status: '' });
    setSearch('');
    setPage(1);
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">📋 Transactions</div>
        <div className="page-sub">Browse, filter, and search all cryptocurrency transactions</div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 16 }}>
        {/* Coin Filter */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>
            Cryptocurrency
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {COINS.map(c => (
              <button
                key={c}
                className={`btn ${filters.coin === c ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '4px 12px', fontSize: 12, fontWeight: 700 }}
                onClick={() => setFilter('coin', c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Type + Status */}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>Transaction Type</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {TYPES.map(t => (
                <button key={t}
                  className={`btn ${filters.type === t ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '4px 12px', fontSize: 12, textTransform: 'capitalize' }}
                  onClick={() => setFilter('type', t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>Status</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {STATUSES.map(s => (
                <button key={s}
                  className={`btn ${filters.status === s ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '4px 12px', fontSize: 12, textTransform: 'capitalize' }}
                  onClick={() => setFilter('status', s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Wallet Search + Clear */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            className="filter-input"
            style={{ flex: 1, maxWidth: 340 }}
            placeholder="🔍 Search by wallet address..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          {activeFilterCount > 0 && (
            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={clearAll}>
              ✕ Clear all ({activeFilterCount})
            </button>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-3)', marginLeft: 'auto' }}>
            {pagination.total?.toLocaleString() ?? 0} results
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner"/><span>Loading transactions...</span></div>
        ) : data.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No transactions found</div>
            <p>Try adjusting your filters or uploading data first.</p>
          </div>
        ) : (
          <>
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>TX Hash</th>
                    <th>Timestamp</th>
                    <th>Wallet</th>
                    <th>Type</th>
                    <th>Coin</th>
                    <th>Amount</th>
                    <th>Price (USD)</th>
                    <th>Value (USD)</th>
                    <th>Fee</th>
                    <th>Network</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(r => (
                    <tr key={r.transaction_id}>
                      <td>
                        <span className="wallet-addr" title={r.transaction_id}>
                          {r.transaction_id.slice(0, 8)}...
                        </span>
                      </td>
                      <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                        {r.timestamp?.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td>
                        <span className="wallet-addr" title={r.wallet_address}>
                          {r.wallet_address.slice(0, 6)}...{r.wallet_address.slice(-4)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${r.transaction_type}`}>{r.transaction_type}</span>
                      </td>
                      <td><span className="coin-tag">{r.cryptocurrency}</span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {Number(r.amount).toFixed(5)}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-2)' }}>
                        ${Number(r.price_usd).toLocaleString()}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-1)' }}>
                        {fmt(r.total_value_usd)}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-3)', fontFamily: 'monospace' }}>
                        ${Number(r.fee_usd).toFixed(4)}
                      </td>
                      <td style={{ fontSize: 12 }}>{r.network}</td>
                      <td>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination">
              <span className="page-info">
                Page {pagination.page} of {pagination.pages} · {pagination.total?.toLocaleString()} total
              </span>
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(1)}>«</button>
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>

              {/* Page number buttons */}
              {Array.from({ length: Math.min(5, pagination.pages || 1) }, (_, i) => {
                const p = Math.max(1, Math.min(pagination.pages - 4, page - 2)) + i;
                return (
                  <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>
                    {p}
                  </button>
                );
              })}

              <button className="page-btn" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Next ›</button>
              <button className="page-btn" disabled={page >= pagination.pages} onClick={() => setPage(pagination.pages)}>»</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
