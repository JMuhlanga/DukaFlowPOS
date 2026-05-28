import React, { useEffect, useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API = 'http://localhost:4000';

const METHOD_LABELS = { cash: 'Cash', card: 'Card', mpesa: 'M-Pesa' };

const getStoredUser = () => {
  const raw = window.localStorage.getItem('dukaflow_user') ?? window.sessionStorage.getItem('dukaflow_user');
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
};

// ── PDF generator ────────────────────────────────────────────────────────────
function generateReceiptPDF(sale) {
  const fmt = (n) => {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: sale.currencyCode || 'KES' }).format(Number(n || 0));
    } catch {
      return `${sale.currencyCode} ${Number(n || 0).toFixed(2)}`;
    }
  };

  const doc = new jsPDF({ unit: 'mm', format: [80, 250], orientation: 'portrait' });
  const W = doc.internal.pageSize.width;
  let y = 10;

  const center = (text, yPos, size = 9, bold = false) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.text(text, W / 2, yPos, { align: 'center' });
  };
  const line = (yPos) => {
    doc.setDrawColor(180, 180, 180);
    doc.line(4, yPos, W - 4, yPos);
  };

  center(sale.storeInfo.store_name || 'DukaFlow Shop', y, 13, true); y += 6;
  if (sale.storeInfo.store_address) { center(sale.storeInfo.store_address, y, 8); y += 5; }
  if (sale.storeInfo.phone_number)  { center(sale.storeInfo.phone_number, y, 8);  y += 5; }

  line(y); y += 5;

  center('RECEIPT', y, 11, true); y += 5;
  center(sale.date.toLocaleString(), y, 8); y += 5;
  if (sale.saleId) { center(`Transaction #${String(sale.saleId).padStart(4, '0')}`, y, 8); y += 5; }

  line(y); y += 3;

  autoTable(doc, {
    startY: y,
    head: [['Item', 'Qty', 'Price', 'Total']],
    body: sale.items.map(i => [
      i.name,
      String(i.quantity),
      fmt(i.price),
      fmt(i.price * i.quantity),
    ]),
    margin: { left: 4, right: 4 },
    theme: 'plain',
    headStyles: { fontStyle: 'bold', fontSize: 8, textColor: 40 },
    bodyStyles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 32 },
      1: { cellWidth: 8,  halign: 'center' },
      2: { cellWidth: 16, halign: 'right' },
      3: { cellWidth: 16, halign: 'right' },
    },
  });

  y = doc.lastAutoTable.finalY + 3;
  line(y); y += 5;

  const row = (label, value, bold = false) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.text(label, 4, y);
    doc.text(value, W - 4, y, { align: 'right' });
    y += 5;
  };

  row('Subtotal:', fmt(sale.subtotal));
  row(`Tax (${sale.taxRate}%):`, fmt(sale.tax));
  line(y); y += 4;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', 4, y);
  doc.text(fmt(sale.total), W - 4, y, { align: 'right' });
  y += 6;
  line(y); y += 5;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  row('Payment:', METHOD_LABELS[sale.paymentMethod] || sale.paymentMethod);
  if (sale.paymentMethod === 'cash' && sale.received != null) {
    row('Received:', fmt(sale.received));
    doc.setFont('helvetica', 'bold');
    row('Change:', fmt(sale.change), true);
    doc.setFont('helvetica', 'normal');
  }

  line(y); y += 6;
  center('Thank you for your purchase!', y, 9, true);

  doc.save(`receipt-${sale.saleId || Date.now()}.pdf`);
}

// ── Receipt modal ─────────────────────────────────────────────────────────────
const ReceiptModal = ({ sale, onClose }) => {
  const fmt = useMemo(() => {
    try {
      const f = new Intl.NumberFormat(undefined, { style: 'currency', currency: sale.currencyCode || 'KES' });
      return (n) => f.format(Number(n || 0));
    } catch {
      return (n) => `${sale.currencyCode} ${Number(n || 0).toFixed(2)}`;
    }
  }, [sale.currencyCode]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[90vh] flex flex-col">
        {/* Receipt body */}
        <div className="overflow-y-auto p-6 font-mono text-sm flex-1">
          <div className="text-center mb-4">
            <p className="text-base font-bold">{sale.storeInfo.store_name}</p>
            {sale.storeInfo.store_address && <p className="text-xs text-slate-500">{sale.storeInfo.store_address}</p>}
            {sale.storeInfo.phone_number  && <p className="text-xs text-slate-500">{sale.storeInfo.phone_number}</p>}
          </div>

          <div className="border-t border-dashed border-slate-300 my-3" />

          <div className="text-center mb-3">
            <p className="font-bold tracking-widest text-xs">RECEIPT</p>
            <p className="text-xs text-slate-400">{sale.date.toLocaleString()}</p>
            {sale.saleId && (
              <p className="text-xs text-slate-400">Transaction #{String(sale.saleId).padStart(4, '0')}</p>
            )}
          </div>

          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Items */}
          <div className="space-y-1 mb-3">
            <div className="flex text-[10px] font-bold text-slate-400 uppercase mb-1">
              <span className="flex-1">Item</span>
              <span className="w-8 text-center">Qty</span>
              <span className="w-20 text-right">Total</span>
            </div>
            {sale.items.map((item, i) => (
              <div key={i} className="flex items-start">
                <span className="flex-1 text-xs leading-tight">{item.name}</span>
                <span className="w-8 text-center text-xs">{item.quantity}</span>
                <span className="w-20 text-right text-xs">{fmt(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Totals */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span>{fmt(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tax ({sale.taxRate}%)</span>
              <span>{fmt(sale.tax)}</span>
            </div>
          </div>

          <div className="border-t border-slate-300 my-2" />

          <div className="flex justify-between font-bold text-base">
            <span>TOTAL</span>
            <span>{fmt(sale.total)}</span>
          </div>

          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Payment */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Payment</span>
              <span className="font-medium">{METHOD_LABELS[sale.paymentMethod] || sale.paymentMethod}</span>
            </div>
            {sale.paymentMethod === 'cash' && sale.received != null && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-500">Received</span>
                  <span>{fmt(sale.received)}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-600">
                  <span>Change</span>
                  <span>{fmt(sale.change)}</span>
                </div>
              </>
            )}
          </div>

          <div className="border-t border-dashed border-slate-300 my-3" />
          <p className="text-center text-xs font-bold tracking-wide">Thank you for your purchase!</p>
        </div>

        {/* Action buttons */}
        <div className="p-4 border-t flex gap-3">
          <button
            onClick={() => generateReceiptPDF(sale)}
            className="flex-1 py-3 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 text-sm"
          >
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 text-sm"
          >
            New Sale
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const Sales = () => {
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [taxRate, setTaxRate] = useState(8);
  const [currency, setCurrency] = useState('USD');
  const [storeInfo, setStoreInfo] = useState({ store_name: 'DukaFlow Shop', store_address: '', phone_number: '' });
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [submittingSale, setSubmittingSale] = useState(false);
  const [saleError, setSaleError] = useState('');
  const [completedSale, setCompletedSale] = useState(null);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const safeTaxRate = Number.isFinite(Number(taxRate)) ? Number(taxRate) : 0;
  const tax = subtotal * (safeTaxRate / 100);
  const total = subtotal + tax;
  const receivedNum = Number(receivedAmount) || 0;
  const change = receivedNum - total;
  const insufficientCash = paymentMethod === 'cash' && receivedAmount !== '' && receivedNum < total;

  const money = useMemo(() => {
    const code = String(currency || 'USD').trim().toUpperCase();
    try {
      const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: code });
      return (n) => fmt.format(Number(n || 0));
    } catch {
      const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
      return (n) => fmt.format(Number(n || 0));
    }
  }, [currency]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Load products
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setProductsError(''); setLoadingProducts(true);
      try {
        const r = await fetch(`${API}/api/products`);
        const data = await r.json().catch(() => []);
        if (!r.ok) throw new Error(data?.error || 'Failed to load products');
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setProductsError(e?.message || 'Failed to load products');
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // Load settings
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch(`${API}/api/settings`);
        const data = await r.json().catch(() => ({}));
        if (!r.ok) return;
        const rate = Number(data?.tax_rate);
        if (!cancelled && Number.isFinite(rate)) setTaxRate(rate);
        const cur = String(data?.currency ?? '').trim();
        if (!cancelled && cur) setCurrency(cur);
        if (!cancelled) setStoreInfo({
          store_name:    data?.store_name    || 'DukaFlow Shop',
          store_address: data?.store_address || '',
          phone_number:  data?.phone_number  || '',
        });
      } catch { /* keep defaults */ }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(['All Items']);
    for (const p of products) if (p?.category) set.add(p.category);
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(p => {
      if (!p) return false;
      if (activeCategory !== 'All Items' && p.category !== activeCategory) return false;
      if (!q) return true;
      return String(p.name ?? '').toLowerCase().includes(q) || String(p.sku ?? '').toLowerCase().includes(q);
    });
  }, [products, search, activeCategory]);

  const completePayment = async () => {
    if (submittingSale) return;
    setSaleError('');

    const user = getStoredUser();
    if (!user?.id) { setSaleError('Please log in again.'); return; }
    if (cart.length === 0) { setSaleError('Cart is empty.'); return; }
    if (insufficientCash) { setSaleError('Received amount is less than total.'); return; }

    const payload = {
      user_id: user.id,
      total_amount: Number(total.toFixed(2)),
      payment_method: paymentMethod,
      items: cart.map(i => ({ product_id: i.id, quantity: i.quantity, unit_price: i.price })),
    };

    setSubmittingSale(true);
    try {
      const r = await fetch(`${API}/api/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.error || 'Failed to record sale');

      // Build receipt data before clearing cart
      setCompletedSale({
        saleId:        data.saleId,
        items:         cart.map(i => ({ ...i })),
        subtotal,
        tax,
        total,
        taxRate:       safeTaxRate,
        paymentMethod,
        received:      paymentMethod === 'cash' && receivedAmount !== '' ? receivedNum : null,
        change:        paymentMethod === 'cash' && receivedAmount !== '' ? change : null,
        date:          new Date(),
        storeInfo,
        currencyCode:  currency,
      });

      setCart([]);
      setReceivedAmount('');
    } catch (e) {
      setSaleError(e?.message || 'Failed to record sale');
    } finally {
      setSubmittingSale(false);
    }
  };

  return (
    <>
      {completedSale && (
        <ReceiptModal sale={completedSale} onClose={() => setCompletedSale(null)} />
      )}

      <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-120px)]">
        {/* Product Grid */}
        <div className="flex-1 lg:overflow-y-auto lg:pr-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Sales</h2>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="px-4 py-2 border rounded-xl w-full sm:w-72 focus:outline-blue-500" />
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 border-b pb-4">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${cat === activeCategory ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {loadingProducts ? (
              <div className="col-span-4 text-slate-500 text-sm">Loading products…</div>
            ) : productsError ? (
              <div className="col-span-4 text-rose-600 text-sm font-semibold">{productsError}</div>
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-4 text-slate-500 text-sm">No products found.</div>
            ) : filteredProducts.map(item => (
              <button key={item.id}
                onClick={() => addToCart({ id: item.id, name: item.name, price: Number(item.price), category: item.category, image_url: item.image_url })}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-blue-500 transition-all flex flex-col items-center gap-3">
                {item.image_url ? (
                  <img src={`${API}${item.image_url}`} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-slate-100" />
                )}
                <p className="font-bold text-slate-800 text-center text-sm">{item.name}</p>
                <p className="text-blue-600 font-bold">{money(item.price)}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Cart Sidebar */}
        <div className="w-full lg:w-96 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h3 className="font-bold text-lg">Current Order</h3>
            <button onClick={() => setCart([])} className="text-xs text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded">Clear</button>
          </div>

          <div className="flex-1 lg:overflow-y-auto p-4 space-y-4">
            {cart.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                {item.image_url ? (
                  <img src={`${API}${item.image_url}`} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-slate-100 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-slate-400">{money(item.price)} × {item.quantity}</p>
                </div>
                <p className="font-bold text-sm">{money(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="p-6 bg-slate-50 space-y-3">
            <div className="flex justify-between text-slate-500 text-sm">
              <span>Subtotal</span><span>{money(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-sm">
              <span>Tax ({safeTaxRate.toFixed(2).replace(/\.00$/, '')}%)</span><span>{money(tax)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-slate-900 border-t pt-3">
              <span>Total</span><span>{money(total)}</span>
            </div>

            {/* Payment method */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              {[{ id: 'cash', label: 'Cash' }, { id: 'card', label: 'Card' }, { id: 'mpesa', label: 'M-Pesa' }].map(({ id, label }) => (
                <button key={id} onClick={() => { setPaymentMethod(id); setReceivedAmount(''); }}
                  className={`py-3 rounded-xl font-bold text-sm ${paymentMethod === id ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Cash: received amount + change */}
            {paymentMethod === 'cash' && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Amount Received
                </label>
                <input
                  type="number" inputMode="decimal" step="1" min="0"
                  value={receivedAmount}
                  onChange={e => setReceivedAmount(e.target.value)}
                  placeholder={total.toFixed(2)}
                  className={`w-full px-4 py-3 rounded-xl border text-right font-bold text-lg outline-none focus:ring-4 transition-colors ${
                    insufficientCash
                      ? 'border-rose-400 bg-rose-50 focus:ring-rose-100'
                      : receivedAmount && !insufficientCash
                      ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-100'
                      : 'border-slate-200 bg-white focus:ring-blue-50 focus:border-blue-500'
                  }`}
                />
                {receivedAmount !== '' && !insufficientCash && (
                  <div className="flex justify-between items-center bg-emerald-50 rounded-xl px-4 py-2">
                    <span className="text-sm font-bold text-emerald-700">Change</span>
                    <span className="text-lg font-bold text-emerald-700">{money(change)}</span>
                  </div>
                )}
                {insufficientCash && (
                  <p className="text-rose-600 text-xs font-semibold">
                    Received is less than total ({money(total)})
                  </p>
                )}
              </div>
            )}

            {saleError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-2xl px-4 py-3">
                {saleError}
              </div>
            )}

            <button onClick={completePayment}
              disabled={submittingSale || cart.length === 0 || insufficientCash}
              className="w-full py-4 bg-emerald-500 disabled:bg-slate-300 text-white rounded-xl font-bold mt-2 hover:bg-emerald-600 transition-colors disabled:hover:bg-slate-300">
              {submittingSale ? 'Processing…' : 'Complete Payment'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sales;
