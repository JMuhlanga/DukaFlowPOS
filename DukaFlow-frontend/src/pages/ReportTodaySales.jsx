import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:4000';
const METHOD_LABELS = { cash: 'Cash', card: 'Card', mpesa: 'M-Pesa' };

const ReportTodaySales = () => {
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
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
        const r = await fetch(`${API}/api/dashboard/today-sales`);
        const data = await r.json().catch(() => []);
        if (!r.ok) throw new Error(data?.error || 'Failed to load');
        if (!cancelled) setSales(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load today\'s sales');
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

  const totalIncome = useMemo(() => sales.reduce((s, row) => s + Number(row.total_amount || 0), 0), [sales]);

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div>
      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Today's Sales Report</h1>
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
            <h2 className="text-2xl font-bold text-slate-900">Today's Sales</h2>
            <p className="text-slate-500 text-sm">{today}</p>
          </div>
        </div>
        <button onClick={() => window.print()}
          className="px-5 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm hover:bg-slate-900 flex items-center gap-2">
          🖨 Print
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Total Income</p>
          <p className="text-2xl font-bold text-blue-600">{loading ? '—' : money(totalIncome)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Transactions</p>
          <p className="text-2xl font-bold text-emerald-600">{loading ? '—' : sales.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-400 font-medium mb-1">Avg. Sale Value</p>
          <p className="text-2xl font-bold text-slate-700">
            {loading || sales.length === 0 ? '—' : money(totalIncome / sales.length)}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-xl px-4 py-3 mb-4">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="min-w-[700px] w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Sale #</th>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Cashier</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading…</td></tr>
              ) : sales.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No sales today yet.</td></tr>
              ) : sales.map(s => (
                <tr key={s.id} className="text-sm text-slate-600 hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono font-bold text-slate-800">
                    #{String(s.id).padStart(4, '0')}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-6 py-4">{s.username || <span className="text-slate-300 italic">—</span>}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">
                      {s.item_count}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      s.payment_method === 'cash'  ? 'bg-blue-50 text-blue-600' :
                      s.payment_method === 'mpesa' ? 'bg-emerald-50 text-emerald-600' :
                                                     'bg-purple-50 text-purple-600'
                    }`}>
                      {METHOD_LABELS[s.payment_method] || s.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-800">{money(s.total_amount)}</td>
                </tr>
              ))}
            </tbody>
            {!loading && sales.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                <tr>
                  <td colSpan={5} className="px-6 py-4 font-bold text-slate-700 text-sm">Total</td>
                  <td className="px-6 py-4 text-right font-bold text-blue-700 text-base">{money(totalIncome)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportTodaySales;
