import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:4000';

const ReportLowStock = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setError(''); setLoading(true);
      try {
        const r = await fetch(`${API}/api/dashboard/low-stock`);
        const data = await r.json().catch(() => []);
        if (!r.ok) throw new Error(data?.error || 'Failed to load');
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load low stock data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const outOfStock = products.filter(p => Number(p.stock_quantity) <= 0).length;
  const lowStock   = products.filter(p => Number(p.stock_quantity) > 0).length;

  return (
    <div>
      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Low Stock Alert — Report</h1>
        <p className="text-slate-500 text-sm">Printed: {new Date().toLocaleString()}</p>
      </div>

      {/* Screen header */}
      <div className="flex items-center justify-between gap-4 mb-8 print:hidden">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-medium text-sm hover:bg-slate-200">
            ← Dashboard
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Low Stock Alert</h2>
            <p className="text-slate-500 text-sm">Products at or below minimum stock level</p>
          </div>
        </div>
        <button onClick={() => window.print()}
          className="px-5 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-900 flex items-center gap-2">
          🖨 Print
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Total Alerts</p>
          <p className="text-2xl font-bold text-rose-600">{loading ? '—' : products.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Out of Stock</p>
          <p className="text-2xl font-bold text-rose-700">{loading ? '—' : outOfStock}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Low Stock</p>
          <p className="text-2xl font-bold text-amber-600">{loading ? '—' : lowStock}</p>
        </div>
      </div>

      <div className="flex justify-end mb-4 print:hidden">
        <button onClick={() => navigate('/stock')}
          className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700">
          Go to Stock Management →
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-xl px-4 py-3 mb-4">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="min-w-[700px] w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right">Current Stock</th>
                <th className="px-6 py-4 text-right">Min Level</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading…</td></tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    All products are well stocked!
                  </td>
                </tr>
              ) : products.map(p => {
                const qty = Number(p.stock_quantity);
                const isOut = qty <= 0;
                return (
                  <tr key={p.id} className={`text-sm hover:bg-slate-50 ${isOut ? 'bg-rose-50/30' : 'bg-amber-50/20'}`}>
                    <td className="px-6 py-4 font-bold text-slate-800">{p.name}</td>
                    <td className="px-6 py-4 font-mono text-slate-500 text-xs">{p.sku || '—'}</td>
                    <td className="px-6 py-4 text-slate-500">{p.category || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-bold text-base ${isOut ? 'text-rose-700' : 'text-amber-700'}`}>
                        {qty}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">{p.min_stock_level}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        isOut ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {isOut ? 'Out of Stock' : 'Low Stock'}
                      </span>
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
};

export default ReportLowStock;
