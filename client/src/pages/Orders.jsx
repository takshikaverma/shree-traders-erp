import React from "react";
import { useEffect, useState } from 'react';
import api, { money } from '../api';
import { useAuth } from '../context/AuthContext';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [lines, setLines] = useState([]);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadOrders() {
    try { setOrders(await api.get('/orders')); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => {
    loadOrders();
    api.get('/customers?limit=50').then(data => setCustomers(data.items)).catch(e => setError(e.message));
    api.get('/products?limit=50').then(data => setProducts(data.items)).catch(e => setError(e.message));
  }, []);

  function addLine() {
    if (!productId || Number(quantity) <= 0) return;
    setLines(current => [...current, { productId, quantity: Number(quantity) }]);
    setProductId('');
    setQuantity(1);
  }

  function clearForm() { setEditingId(''); setCustomerId(''); setLines([]); }
  async function saveOrder(event) {
    event.preventDefault(); setError(''); setMessage('');
    try {
      if (editingId) await api.put(`/orders/${editingId}`, { customerId, items: lines });
      else await api.post('/orders', { customerId, items: lines });
      setMessage(editingId ? 'Draft order updated.' : 'Draft order created.');
      clearForm(); await loadOrders();
    } catch (e) { setError(e.message); }
  }

  async function editOrder(order) {
    try {
      const fullOrder = await api.get(`/orders/${order._id}`);
      setEditingId(order._id);
      setCustomerId(fullOrder.customer?._id || fullOrder.customer);
      setLines(fullOrder.items.map(item => ({ productId: item.product?._id || item.product, quantity: item.quantity })));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setError(e.message); }
  }

  async function action(orderId, actionName) {
    setError(''); setMessage('');
    try {
      await api.post(`/orders/${orderId}/${actionName}`);
      setMessage(actionName === 'confirm' ? 'Order confirmed. Stock has been reduced.' : 'Order cancelled. Stock has been restored.');
      await loadOrders();
    } catch (e) { setError(e.message); }
  }

  async function makeInvoice(orderId) {
    try {
      const invoice = await api.post(`/invoices/from-order/${orderId}`);
      setMessage(`Invoice ${invoice.invoiceNo} is ready. Open the Invoices page to print it.`);
      await loadOrders();
    } catch (e) { setError(e.message); }
  }

  return <>
    <PageTitle title="Sales orders" description="Create draft orders, confirm stock and follow each order status." />
    <section className="panel">
      <div className="panel-heading"><div><h2>{editingId ? 'Edit draft order' : 'Create a draft order'}</h2><p>Add one or more products to the order.</p></div></div>
      <form onSubmit={saveOrder}>
        <label className="field-narrow">Customer<select value={customerId} onChange={e => setCustomerId(e.target.value)} required><option value="">Choose a customer</option>{customers.map(c => <option key={c._id} value={c._id}>{c.name} · {c.state}</option>)}</select></label>
        <div className="add-line-row">
          <label>Product<select value={productId} onChange={e => setProductId(e.target.value)}><option value="">Choose a product</option>{products.map(p => <option key={p._id} value={p._id}>{p.name} · {p.stock} available</option>)}</select></label>
          <label>Quantity<input type="number" min="0.01" step="0.01" value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
          <button type="button" className="secondary-button align-bottom" onClick={addLine} disabled={!productId}>Add item</button>
        </div>
        {lines.length > 0 && <div className="order-lines">{lines.map((line, index) => {
          const product = products.find(item => item._id === line.productId);
          return <div className="order-line" key={`${line.productId}-${index}`}><span>{product?.name || 'Product'} × {line.quantity}</span><button type="button" className="text-button danger-text" onClick={() => setLines(lines.filter((_, i) => i !== index))}>Remove</button></div>;
        })}</div>}
        <div className="form-actions"><button className="primary-button" disabled={!customerId || !lines.length}>{editingId ? 'Save draft changes' : 'Create draft order'}</button>{editingId && <button type="button" className="secondary-button" onClick={clearForm}>Stop editing</button>}</div>
      </form>
      <ErrorMessage>{error}</ErrorMessage>{message && <div className="alert success">{message}</div>}
    </section>
    <section className="panel">
      <div className="panel-heading"><div><h2>Order list</h2><p>Draft orders can be edited. Invoiced orders are locked.</p></div></div>
      {!orders ? <Loading /> : orders.length ? <div className="table-wrap"><table><thead><tr><th>Order no.</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>{orders.map(order => <tr key={order._id}><td><strong>{order.orderNo}</strong></td><td>{order.customerSnapshot?.name}</td><td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td><td>{money(order.grandTotal)}</td><td><span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span></td><td className="row-actions">
        {order.status === 'Draft' && <><button className="text-button" onClick={() => editOrder(order)}>Edit</button><button className="text-button" onClick={() => action(order._id, 'confirm')}>Confirm</button></>}
        {order.status === 'Confirmed' && <><button className="text-button" onClick={() => makeInvoice(order._id)}>Invoice</button>{user.role === 'Admin' && <button className="text-button danger-text" onClick={() => action(order._id, 'cancel')}>Cancel</button>}</>}
        {order.status === 'Invoiced' && <span className="muted">Locked</span>}
      </td></tr>)}</tbody></table></div> : <EmptyState>No orders created yet.</EmptyState>}
    </section>
  </>;
}
