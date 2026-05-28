import React, { useEffect, useMemo, useRef, useState } from 'react';

const API = 'http://localhost:4000';

const EMPTY_FORM = {
  name: '', sku: '', category: '', price: '', stock_quantity: '', min_stock_level: '',
};

const ProductModal = ({
  title, form, onFieldChange, onImageChange, imagePreview, imageInputRef,
  error, submitting, onCancel, submitLabel, onSubmit,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
    <button type="button" onClick={onCancel} className="absolute inset-0 bg-black/60" aria-label="Close" />
    <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
      <h3 className="text-lg font-bold text-slate-900 mb-4">{title}</h3>
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Image picker — spans full row */}
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Product Image <span className="font-normal normal-case">(optional)</span>
            </label>
            <div className="flex items-center gap-4">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300 text-xs flex-shrink-0">
                  No image
                </div>
              )}
              <div className="flex-1 min-w-0">
                <input ref={imageInputRef} type="file" accept="image/*" onChange={onImageChange}
                  className="text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full" />
                <p className="text-xs text-slate-400 mt-1">JPG, PNG, WebP — max 5 MB</p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Product name</label>
            <input type="text" value={form.name} onChange={onFieldChange('name')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. Sugar 1kg" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</label>
            <input type="text" value={form.sku} onChange={onFieldChange('sku')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. SUG-001" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Category</label>
            <input type="text" value={form.category} onChange={onFieldChange('category')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. Grocery" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Price</label>
            <input type="number" inputMode="decimal" step="0.01" min="0" value={form.price} onChange={onFieldChange('price')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. 120.00" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stock quantity</label>
            <input type="number" inputMode="numeric" step="1" min="0" value={form.stock_quantity} onChange={onFieldChange('stock_quantity')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. 50" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Min stock level</label>
            <input type="number" inputMode="numeric" step="1" min="1" value={form.min_stock_level} onChange={onFieldChange('min_stock_level')} required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-500"
              placeholder="e.g. 10" />
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-xl px-4 py-3">{error}</div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onCancel} disabled={submitting}
            className="flex-1 py-3 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" disabled={submitting}
            className="flex-1 py-3 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-300">
            {submitting ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  </div>
);

const StockManagement = () => {
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addImageFile, setAddImageFile] = useState(null);
  const [addImagePreview, setAddImagePreview] = useState('');
  const addImageRef = useRef(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState('');
  const [editExistingImage, setEditExistingImage] = useState('');
  const editImageRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/settings`)
      .then(r => r.json()).catch(() => ({}))
      .then(data => { if (!cancelled && data?.currency) setCurrencyCode(data.currency); });
    return () => { cancelled = true; };
  }, []);

  const money = useMemo(() => {
    const code = String(currencyCode || 'USD').trim().toUpperCase();
    try {
      const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: code });
      return (n) => fmt.format(Number(n || 0));
    } catch {
      const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
      return (n) => fmt.format(Number(n || 0));
    }
  }, [currencyCode]);

  const fetchProducts = async () => {
    setError(''); setLoading(true);
    try {
      const r = await fetch(`${API}/api/products`);
      const data = await r.json().catch(() => []);
      if (!r.ok) throw new Error(data?.error || 'Failed to load products');
      setStockItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const buildFD = (form, imageFile, existingImageUrl) => {
    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('sku', form.sku.trim());
    fd.append('category', form.category.trim());
    fd.append('price', form.price);
    fd.append('stock_quantity', form.stock_quantity);
    fd.append('min_stock_level', form.min_stock_level);
    if (imageFile) fd.append('image', imageFile);
    else if (existingImageUrl) fd.append('image_url', existingImageUrl);
    return fd;
  };

  const validate = (form, setErr) => {
    if (!form.name.trim() || !form.sku.trim() || !form.category.trim()) {
      setErr('Name, SKU and category are required.'); return false;
    }
    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      setErr('Price must be greater than 0.'); return false;
    }
    if (!Number.isInteger(Number(form.stock_quantity)) || Number(form.stock_quantity) < 0) {
      setErr('Stock quantity must be 0 or more.'); return false;
    }
    if (!Number.isInteger(Number(form.min_stock_level)) || Number(form.min_stock_level) < 1) {
      setErr('Min stock level must be at least 1.'); return false;
    }
    return true;
  };

  const fieldSetter = (setter) => (field) => (e) =>
    setter(prev => ({ ...prev, [field]: e.target.value }));

  // Add
  const openAdd = () => {
    setAddError(''); setAddForm(EMPTY_FORM);
    setAddImageFile(null); setAddImagePreview('');
    setAddOpen(true);
  };
  const closeAdd = () => { if (adding) return; setAddOpen(false); };
  const onAddImg = (e) => {
    const f = e.target.files?.[0];
    if (f) { setAddImageFile(f); setAddImagePreview(URL.createObjectURL(f)); }
  };
  const submitAdd = async (e) => {
    e.preventDefault();
    if (adding || !validate(addForm, setAddError)) return;
    setAdding(true);
    try {
      const r = await fetch(`${API}/api/products`, { method: 'POST', body: buildFD(addForm, addImageFile, null) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.error || 'Failed to add product');
      await fetchProducts();
      setAddOpen(false);
    } catch (err) {
      setAddError(err?.message || 'Failed to add product');
    } finally {
      setAdding(false);
    }
  };

  // Edit
  const openEdit = (item) => {
    setEditError(''); setEditId(item.id);
    setEditForm({
      name: item.name || '', sku: item.sku || '', category: item.category || '',
      price: String(item.price ?? ''), stock_quantity: String(item.stock_quantity ?? ''),
      min_stock_level: String(item.min_stock_level ?? ''),
    });
    setEditImageFile(null);
    const existing = item.image_url || '';
    setEditExistingImage(existing);
    setEditImagePreview(existing ? `${API}${existing}` : '');
    setEditOpen(true);
  };
  const closeEdit = () => { if (editing) return; setEditOpen(false); };
  const onEditImg = (e) => {
    const f = e.target.files?.[0];
    if (f) { setEditImageFile(f); setEditImagePreview(URL.createObjectURL(f)); }
  };
  const submitEdit = async (e) => {
    e.preventDefault();
    if (editing || !validate(editForm, setEditError)) return;
    setEditing(true);
    try {
      const r = await fetch(`${API}/api/products/${editId}`, {
        method: 'PUT', body: buildFD(editForm, editImageFile, editExistingImage),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.error || 'Failed to update product');
      await fetchProducts();
      setEditOpen(false);
    } catch (err) {
      setEditError(err?.message || 'Failed to update product');
    } finally {
      setEditing(false);
    }
  };

  // Delete
  const deleteProduct = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      const r = await fetch(`${API}/api/products/${item.id}`, { method: 'DELETE' });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.error || 'Failed to delete product');
      await fetchProducts();
    } catch (err) {
      setError(err?.message || 'Failed to delete product');
    }
  };

  const { totalProducts, inStockCount, lowStockCount, outOfStockCount } = useMemo(() => {
    let inStock = 0, lowStock = 0, outOfStock = 0;
    for (const item of stockItems) {
      const qty = Number(item?.stock_quantity ?? 0);
      const min = Number(item?.min_stock_level ?? 0);
      if (qty <= 0) outOfStock++;
      else if (qty <= min) lowStock++;
      else inStock++;
    }
    return { totalProducts: stockItems.length, inStockCount: inStock, lowStockCount: lowStock, outOfStockCount: outOfStock };
  }, [stockItems]);

  const rows = useMemo(() => stockItems.map((item) => {
    const qty = Number(item?.stock_quantity ?? 0);
    const min = Number(item?.min_stock_level ?? 0);
    const status = qty <= 0 ? 'Out of Stock' : qty <= min ? 'Low Stock' : 'In Stock';
    return { ...item, quantity: qty, status };
  }), [stockItems]);

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Stock Management</h2>
          <p className="text-slate-500 text-sm">Manage your inventory and products</p>
        </div>
        <button type="button" onClick={openAdd}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold w-full sm:w-auto">
          + Add Product
        </button>
      </div>

      {addOpen && (
        <ProductModal
          title="Add product"
          form={addForm}
          onFieldChange={fieldSetter(setAddForm)}
          onImageChange={onAddImg}
          imagePreview={addImagePreview}
          imageInputRef={addImageRef}
          error={addError}
          submitting={adding}
          onCancel={closeAdd}
          submitLabel="Add Product"
          onSubmit={submitAdd}
        />
      )}

      {editOpen && (
        <ProductModal
          title="Edit product"
          form={editForm}
          onFieldChange={fieldSetter(setEditForm)}
          onImageChange={onEditImg}
          imagePreview={editImagePreview}
          imageInputRef={editImageRef}
          error={editError}
          submitting={editing}
          onCancel={closeEdit}
          submitLabel="Save Changes"
          onSubmit={submitEdit}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Products', val: totalProducts, color: 'text-slate-800' },
          { label: 'In Stock',       val: inStockCount,  color: 'text-emerald-500' },
          { label: 'Low Stock',      val: lowStockCount, color: 'text-amber-500' },
          { label: 'Out of Stock',   val: outOfStockCount, color: 'text-rose-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-sm text-slate-400 font-medium mb-1">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{loading ? '—' : s.val}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-700 text-sm font-semibold rounded-xl px-4 py-3 mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="min-w-[900px] w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((item) => (
                <tr key={item.id} className="text-sm text-slate-600">
                  <td className="px-6 py-4 font-mono">#{String(item.id).padStart(3, '0')}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {item.image_url ? (
                        <img src={`${API}${item.image_url}`} alt=""
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex-shrink-0" />
                      )}
                      <span className="font-bold text-slate-800">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{item.category}</td>
                  <td className="px-6 py-4 font-bold">{money(item.price)}</td>
                  <td className="px-6 py-4">{item.quantity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      item.status === 'In Stock'  ? 'bg-emerald-50 text-emerald-600' :
                      item.status === 'Low Stock' ? 'bg-amber-50 text-amber-600' :
                                                    'bg-rose-50 text-rose-600'
                    }`}>{item.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button onClick={() => openEdit(item)}
                      className="px-3 py-1.5 hover:bg-slate-100 rounded-lg text-slate-500 text-sm font-medium">
                      Edit
                    </button>
                    <button onClick={() => deleteProduct(item)}
                      className="px-3 py-1.5 hover:bg-rose-50 rounded-lg text-rose-400 text-sm font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StockManagement;
