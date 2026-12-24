import React from "react";
import { useEffect, useState } from 'react';
import api from '../api';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

export default function Inventory() {
  const [products, setProducts] = useState(null);
  const [selected, setSelected] = useState('');
  const [ledger, setLedger] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/inventory').then(data => {
      setProducts(data);
      if (data.length) setSelected(data[0]._id);
    }).catch(e => setError(e.message));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLedger(null);
    api.get(`/inventory/${selected}/ledger`).then(setLedger).catch(e => setError(e.message));
  }, [selected]);

  return <>
    <PageTitle title="Inventory" description="Review available stock and the full movement history for each product." />
    <ErrorMessage>{error}</ErrorMessage>
    <section className="panel">
      <div className="panel-heading"><div><h2>Stock ledger</h2><p>Opening stock, sales and cancellation reversals.</p></div>
        <select className="search-input" value={selected} onChange={e => setSelected(e.target.value)} disabled={!products?.length}>
          {products?.map(p => <option value={p._id} key={p._id}>{p.sku} · {p.name}</option>)}
        </select>
      </div>
      {!products ? <Loading /> : !products.length ? <EmptyState>No products are available.</EmptyState> : !ledger ? <Loading /> : <>
        <div className="ledger-summary"><div><small>Product</small><strong>{ledger.product.name}</strong></div><div><small>Current stock</small><strong>{ledger.product.stock} {ledger.product.unit}</strong></div><div><small>Reorder level</small><strong>{ledger.product.reorderLevel}</strong></div></div>
        {ledger.movements.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Movement</th><th>Reference</th><th>In</th><th>Out</th><th>Running balance</th><th>User</th></tr></thead><tbody>{ledger.movements.map(row => <tr key={row._id}><td>{new Date(row.createdAt).toLocaleString('en-IN')}</td><td>{row.type}</td><td>{row.reference}</td><td>{row.quantityIn || '—'}</td><td>{row.quantityOut || '—'}</td><td><strong>{row.runningBalance}</strong></td><td>{row.user?.name || 'System'}</td></tr>)}</tbody></table></div> : <EmptyState>No stock movements recorded for this product.</EmptyState>}
      </>}
    </section>
  </>;
}
