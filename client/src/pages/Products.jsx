import React from "react";
import { useEffect, useState } from 'react';
import api, { money } from '../api';
import { useAuth } from '../context/AuthContext';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

const blank = { sku: '', name: '', unit: 'Pcs', sellingPrice: '', gstRate: 5, openingStock: 0, reorderLevel: 0 };

export default function Products() {
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try { setError(''); setResult(await api.get(`/products?page=${page}&limit=8&search=${encodeURIComponent(search)}`)); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, [page, search]);

  function startEdit(item) {
    setEditing(item._id);
    setForm({ sku: item.sku, name: item.name, unit: item.unit, sellingPrice: item.sellingPrice, gstRate: item.gstRate, openingStock: 0, reorderLevel: item.reorderLevel });
  }
  function reset() { setEditing(''); setForm(blank); }

  async function save(event) {
    event.preventDefault(); setError(''); setMessage('');
    const body = { ...form, sellingPrice: Number(form.sellingPrice), gstRate: Number(form.gstRate), reorderLevel: Number(form.reorderLevel) };
    try {
      if (editing) await api.put(`/products/${editing}`, body);
      else await api.post('/products', { ...body, openingStock: Number(form.openingStock) });
      setMessage(editing ? 'Product updated.' : 'Product added.');
      reset(); await load();
    } catch (e) { setError(e.message); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); setMessage('Product deleted.'); await load(); }
    catch (e) { setError(e.message); }
  }

  return <>
    <PageTitle title="Products" description="Manage product prices, GST rates and reorder levels." />
    <section className="panel">
      <div className="panel-heading"><div><h2>{editing ? 'Edit product' : 'Add product'}</h2><p>Current stock is changed only through stock movements.</p></div></div>
      <form className="form-grid" onSubmit={save}>
        <label>SKU<input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value.toUpperCase() })} required /></label>
        <label>Product name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Unit<select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}><option>Pcs</option><option>Kg</option><option>Box</option></select></label>
        <label>Selling price<input type="number" min="0" step="0.01" value={form.sellingPrice} onChange={e => setForm({ ...form, sellingPrice: e.target.value })} required /></label>
        <label>GST rate<select value={form.gstRate} onChange={e => setForm({ ...form, gstRate: Number(e.target.value) })}>{[0, 5, 12, 18, 28].map(rate => <option key={rate} value={rate}>{rate}%</option>)}</select></label>
        <label>Reorder level<input type="number" min="0" step="0.01" value={form.reorderLevel} onChange={e => setForm({ ...form, reorderLevel: e.target.value })} required /></label>
        {!editing && <label>Opening stock<input type="number" min="0" step="0.01" value={form.openingStock} onChange={e => setForm({ ...form, openingStock: e.target.value })} /></label>}
        <div className="form-actions"><button className="primary-button">{editing ? 'Save changes' : 'Add product'}</button>{editing && <button type="button" className="secondary-button" onClick={reset}>Cancel edit</button>}</div>
      </form>
      <ErrorMessage>{error}</ErrorMessage>{message && <div className="alert success">{message}</div>}
    </section>
    <section className="panel">
      <div className="panel-heading"><div><h2>Product list</h2><p>{result?.total ?? 0} products</p></div><input className="search-input" placeholder="Search SKU or product" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
      {!result ? <Loading /> : result.items.length ? <div className="table-wrap"><table><thead><tr><th>SKU / Product</th><th>Unit</th><th>Price</th><th>GST</th><th>Current stock</th><th>Actions</th></tr></thead><tbody>{result.items.map(item => <tr key={item._id}><td><strong>{item.sku}</strong><small className="cell-sub">{item.name}</small></td><td>{item.unit}</td><td>{money(item.sellingPrice)}</td><td>{item.gstRate}%</td><td>{item.stock} {item.unit}</td><td className="row-actions"><button className="text-button" onClick={() => startEdit(item)}>Edit</button>{user.role === 'Admin' && <button className="text-button danger-text" onClick={() => remove(item._id)}>Delete</button>}</td></tr>)}</tbody></table></div> : <EmptyState>No products match your search.</EmptyState>}
      {result?.pages > 1 && <div className="pagination"><button className="secondary-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {result.pages}</span><button className="secondary-button" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
    </section>
  </>;
}
