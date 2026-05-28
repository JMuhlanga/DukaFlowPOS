import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:4000';

const ReportItemsSold = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currencyCode, setCurrencyCode] = useState('KES');

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/settings`).then(r => r.json()).catch(() => ({}))
      .then(d => { if (!cancelled && d?.currency) setCurrencyCode(d.currency); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setError(''); setLoading(true);
      try {
        const r = await fetch(`${API}/api/dashboard/today-items`);
        const data = await r.json().catch(() => []);
        if (!r.ok) throw new Error(data?.error || 'Failed to load');
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load items sold');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const money = useMemo(() => {
    const code = String(currencyCode || 'KES').trim().toUpperCase();
    try {
      const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: code });
      return (n) => fmt.format(Number(n || 0));
    } catch {
      return (n) => `${code} ${Number(n || 0).toFixed(2)}`;
    }
  }, [currencyCode]);

  const totalQty     = useMemo(() => items.reduce((s, i) => s + Number(i.qty_sold  || 0), 0), [items]);
  const totalRevenue = useMemo(() => items.reduce((s, i) => s + Number(i.revenue   || 0), 0), [items]);
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div>
      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Items Sold Today — Report</h1>
        <p className="text-slate-500 text-sm">Printed: {new Date().toLocaleString()} &nbsp;|&nbsp; {today}</p>
      </div>

      {/* Screen header */}
      <div className="flex items-center justify-between gap-4 mb-8 print:hidden">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')}
            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-medium text-sm hover:bg-slate-200">
            ← Dashboard
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Items Sold Today</h2>
            <p className="text-slate-500 text-sm">{today}</p>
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
          <p className="text-xs text-slate-400 font-medium mb-1">Unique Products Sold</p>
          <p className="text-2xl font-bold text-amber-600">{loading ? '—' : items.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Total Units Sold</p>
          <p className="text-2xl font-bold text-slate-700">{loading ? '—' : totalQty}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-600">{loading ? '—' : money(totalRevenue)}</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-xl px-4 py-3 mb-4">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="min-w-[600px] w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">#</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right">Units Sold</th>
                <th className="px-6 py-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No items sold today yet.</td></tr>
              ) : items.map((item, idx) => (
                <tr key={item.id} className="text-sm text-slate-600 hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-400 font-mono">{idx + 1}</td>
                  <td className="px-6 py-4 font-bold text-slate-800">{item.name}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-500 text-xs font-medium px-2 py-0.5 rounded-full">
                      {item.category || '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="bg-amber-50 text-amber-700 font-bold text-sm px-3 py-1 rounded-full">
                      {item.qty_sold}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-800">{money(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
            {!loading && items.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                <tr>
                  <td colSpan={3} className="px-6 py-4 font-bold text-slate-700 text-sm">Total</td>
                  <td className="px-6 py-4 text-right font-bold text-amber-700">{totalQty} units</td>
                  <td className="px-6 py-4 text-right font-bold text-emerald-700 text-base">{money(totalRevenue)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportItemsSold;
