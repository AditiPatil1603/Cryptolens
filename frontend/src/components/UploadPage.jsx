import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function UploadPage() {
  const [drag,     setDrag]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');
  const [clearing, setClearing] = useState(false);
  const inputRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a .csv file');
      return;
    }
    setError(''); setResult(null); setLoading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await axios.post('/api/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Upload failed. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Delete ALL transaction data? This cannot be undone.')) return;
    setClearing(true);
    try {
      await axios.delete('/api/upload/clear');
      setResult(null);
      setError('');
      alert('All data cleared successfully!');
    } catch (e) {
      setError(e.response?.data?.error || 'Clear failed');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Upload Data</div>
        <div className="page-sub">Upload your cryptocurrency transaction CSV file to analyze it</div>
      </div>

      {/* How it works */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 14 }}>📋 Required CSV Columns</div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Column</th><th>Type</th><th>Example</th><th>Description</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['transaction_id', 'VARCHAR', 'abc123...', 'Unique transaction hash'],
                ['timestamp',      'DATETIME', '2024-01-15 10:30:00', 'When it happened'],
                ['wallet_address', 'VARCHAR', '0xabc...', 'Sender wallet'],
                ['transaction_type','ENUM','buy / sell / transfer', 'Type of transaction'],
                ['cryptocurrency', 'VARCHAR', 'BTC, ETH...', 'Coin symbol'],
                ['amount',         'DECIMAL', '0.5', 'Amount of crypto'],
                ['price_usd',      'DECIMAL', '45000.00', 'Price at time of TX'],
                ['total_value_usd','DECIMAL', '22500.00', 'amount × price'],
                ['fee_usd',        'DECIMAL', '2.50', 'Transaction fee in USD'],
                ['status',         'ENUM', 'confirmed/pending/failed', 'TX status'],
                ['network',        'VARCHAR', 'Ethereum, Bitcoin...', 'Blockchain network'],
              ].map(([col, type, ex, desc]) => (
                <tr key={col}>
                  <td><code style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--bg)', padding: '2px 6px', borderRadius: 4 }}>{col}</code></td>
                  <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{type}</td>
                  <td style={{ fontSize: 12, color: 'var(--accent)' }}>{ex}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-2)' }}>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="card">
        <div
          className={`upload-zone ${drag ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => inputRef.current.click()}
        >
          <input ref={inputRef} type="file" accept=".csv" className="upload-input"
            onChange={e => handleFile(e.target.files[0])} />
          {loading ? (
            <>
              <div className="upload-icon">⏳</div>
              <div className="upload-title">Uploading & inserting into MySQL...</div>
              <div className="progress-bar" style={{ width: 240, margin: '12px auto 0' }}>
                <div className="progress-fill" style={{ width: '70%' }}/>
              </div>
            </>
          ) : (
            <>
              <div className="upload-icon">☁️</div>
              <div className="upload-title">Drop your CSV here or click to browse</div>
              <div className="upload-sub">Supports up to 20MB · CSV format only</div>
            </>
          )}
        </div>

        {error && <div className="alert alert-error" style={{ marginTop: 16 }}>❌ {error}</div>}

        {result && (
          <div className="alert alert-success" style={{ marginTop: 16, flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
            <strong>✅ Upload Successful!</strong>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 6 }}>
              {[
                ['Total Rows',  result.total],
                ['Inserted',    result.inserted],
                ['Skipped (dup)', result.skipped],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 11, opacity: .7 }}>{k}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Space Grotesk' }}>{v}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 12, marginTop: 4 }}>Go to <strong>Dashboard</strong> to see your analytics!</p>
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="card" style={{ borderColor: '#fca5a5' }}>
        <div className="card-title" style={{ color: 'var(--red)', marginBottom: 8 }}>⚠️ Danger Zone</div>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14 }}>
          This will permanently delete ALL transaction data from the database.
        </p>
        <button className="btn btn-danger" onClick={handleClear} disabled={clearing}>
          {clearing ? 'Clearing...' : '🗑️ Clear All Data'}
        </button>
      </div>
    </div>
  );
}
