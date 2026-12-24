import React from "react";
import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

const blank = { name: '', phone: '', email: '', billingAddress: '', state: 'Madhya Pradesh', gstin: '' };

export default function Customers() {
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setError(''); setResult(await api.get(`/customers?page=${page}&limit=8&search=${encodeURIComponent(search)}`)); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, [page, search]);

  function startEdit(item) {
    setEditing(item._id);
    setForm({ name: item.name, phone: item.phone, email: item.email || '', billingAddress: item.billingAddress, state: item.state, gstin: item.gstin });
    setMessage('');
  }
  function reset() { setEditing(''); setForm(blank); }

  async function save(event) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      if (editing) await api.put(`/customers/${editing}`, form);
      else await api.post('/customers', form);
      setMessage(editing ? 'Customer updated.' : 'Customer added.');
      reset(); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this customer?')) return;
    try { await api.delete(`/customers/${id}`); setMessage('Customer deleted.'); await load(); }
    catch (e) { setError(e.message); }
  }

  return <>
    <PageTitle title="Customers" description="Keep retailer contact and GST details up to date." />
    <section className="panel">
      <div className="panel-heading"><div><h2>{editing ? 'Edit customer' : 'Add customer'}</h2><p>Fields marked required must be completed.</p></div></div>
      <form className="form-grid" onSubmit={save}>
        <label>Customer name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required minLength="2" /></label>
        <label>Phone<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required minLength="8" /></label>
        <label>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>State<input value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} required /></label>
        <label className="wide-field">Billing address<input value={form.billingAddress} onChange={e => setForm({ ...form, billingAddress: e.target.value })} required /></label>
        <label>GSTIN<input value={form.gstin} onChange={e => setForm({ ...form, gstin: e.target.value.toUpperCase() })} required maxLength="15" minLength="15" /></label>
        <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add customer'}</button>{editing && <button type="button" className="secondary-button" onClick={reset}>Cancel edit</button>}</div>
      </form>
      <ErrorMessage>{error}</ErrorMessage>{message && <div className="alert success">{message}</div>}
    </section>
    <section className="panel">
      <div className="panel-heading"><div><h2>Customer list</h2><p>{result?.total ?? 0} records</p></div><input className="search-input" placeholder="Search name or phone" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
      {!result ? <Loading /> : result.items.length ? <div className="table-wrap"><table><thead><tr><th>Name</th><th>Phone</th><th>State</th><th>GSTIN</th><th>Actions</th></tr></thead><tbody>{result.items.map(item => <tr key={item._id}><td><strong>{item.name}</strong><small className="cell-sub">{item.email}</small></td><td>{item.phone}</td><td>{item.state}</td><td>{item.gstin}</td><td className="row-actions"><button className="text-button" onClick={() => startEdit(item)}>Edit</button>{user.role === 'Admin' && <button className="text-button danger-text" onClick={() => remove(item._id)}>Delete</button>}</td></tr>)}</tbody></table></div> : <EmptyState>No customers match your search.</EmptyState>}
      {result?.pages > 1 && <div className="pagination"><button className="secondary-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {result.pages}</span><button className="secondary-button" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
    </section>
  </>;
}
