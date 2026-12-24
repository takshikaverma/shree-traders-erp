import React from "react";
import { useEffect, useState } from 'react';
import api, { money } from '../api';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard').then(setData).catch(e => setError(e.message)); }, []);

  if (error) return <><PageTitle title="Dashboard" /><ErrorMessage>{error}</ErrorMessage></>;
  if (!data) return <><PageTitle title="Dashboard" /><Loading /></>;

  const statusTotal = data.orderCounts.reduce((sum, row) => sum + row.count, 0);
  return (
    <>
      <PageTitle title="Dashboard" description="A quick look at sales and stock for your business." />
      <div className="stats-grid">
        <article className="stat-card"><span>Sales this month</span><strong>{money(data.monthlySales)}</strong><small>Confirmed and invoiced orders</small></article>
        <article className="stat-card"><span>Total orders</span><strong>{statusTotal}</strong><small>Across all order statuses</small></article>
        <article className="stat-card"><span>Low-stock items</span><strong>{data.lowStock.length}</strong><small>At or below reorder level</small></article>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Orders by status</h2><p>Current order pipeline</p></div></div>
          {data.orderCounts.length ? <div className="status-list">{data.orderCounts.map(row => <div className="status-row" key={row._id}><span>{row._id}</span><strong>{row.count}</strong></div>)}</div> : <EmptyState>No orders have been created.</EmptyState>}
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Top products</h2><p>Quantity sold</p></div></div>
          {data.topProducts.length ? data.topProducts.map((item, index) => <div className="top-product" key={item._id}><span className="rank">{index + 1}</span><span>{item._id}</span><strong>{item.quantity}</strong></div>) : <EmptyState>No sales recorded yet.</EmptyState>}
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>Low-stock alerts</h2><p>Products that need attention</p></div></div>
        {data.lowStock.length ? <div className="table-wrap"><table><thead><tr><th>SKU</th><th>Product</th><th>Available</th><th>Reorder level</th></tr></thead><tbody>{data.lowStock.map(item => <tr key={item._id}><td>{item.sku}</td><td>{item.name}</td><td><span className="stock-low">{item.stock}</span></td><td>{item.reorderLevel}</td></tr>)}</tbody></table></div> : <EmptyState>All products are above their reorder levels.</EmptyState>}
      </section>
    </>
  );
}
