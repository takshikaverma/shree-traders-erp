import React from "react";
import { useEffect, useState } from 'react';
import api, { money } from '../api';
import PageTitle from '../components/PageTitle';
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback';

export default function Invoices() {
  const [invoices, setInvoices] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try { setInvoices(await api.get('/invoices')); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function openInvoice(id) {
    try { setSelected(await api.get(`/invoices/${id}`)); }
    catch (e) { setError(e.message); }
  }

  return <>
    <PageTitle title="Invoices" description="Invoices are created from confirmed sales orders." />
    <ErrorMessage>{error}</ErrorMessage>
    <section className="panel">
      <div className="panel-heading"><div><h2>Invoice register</h2><p>Generated tax invoices</p></div></div>
      {!invoices ? <Loading /> : invoices.length ? <div className="table-wrap"><table><thead><tr><th>Invoice no.</th><th>Order no.</th><th>Date</th><th>Total</th><th></th></tr></thead><tbody>{invoices.map(invoice => <tr key={invoice._id}><td><strong>{invoice.invoiceNo}</strong></td><td>{invoice.orderNo}</td><td>{new Date(invoice.createdAt).toLocaleDateString('en-IN')}</td><td>{money(invoice.grandTotal)}</td><td><button className="text-button" onClick={() => openInvoice(invoice._id)}>View / print</button></td></tr>)}</tbody></table></div> : <EmptyState>No invoices yet. Generate one from a confirmed order.</EmptyState>}
    </section>
    {selected && <section className="panel invoice-paper">
      <div className="invoice-head"><div><span className="eyebrow">TAX INVOICE</span><h2>{selected.seller.name}</h2><p>{selected.seller.state}</p><p>GSTIN: {selected.seller.gstin || 'Not provided'}</p></div><div className="invoice-number"><strong>{selected.invoiceNo}</strong><small>Order: {selected.orderNo}</small></div></div>
      <div className="invoice-parties"><div><small>Bill to</small><strong>{selected.buyer.name}</strong><p>{selected.buyer.billingAddress}</p><p>{selected.buyer.state}</p><p>GSTIN: {selected.buyer.gstin}</p></div><div><small>Invoice date</small><strong>{new Date(selected.createdAt).toLocaleDateString('en-IN')}</strong></div></div>
      <div className="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Taxable</th><th>CGST</th><th>SGST</th><th>IGST</th><th>Total</th></tr></thead><tbody>{selected.items.map((item, index) => <tr key={index}><td>{item.productName}</td><td>{item.quantity}</td><td>{money(item.rate)}</td><td>{money(item.taxableValue)}</td><td>{money(item.cgst)}</td><td>{money(item.sgst)}</td><td>{money(item.igst)}</td><td>{money(item.lineTotal)}</td></tr>)}</tbody></table></div>
      <div className="invoice-totals"><p>Subtotal <strong>{money(selected.subtotal)}</strong></p><p>CGST <strong>{money(selected.totalCgst)}</strong></p><p>SGST <strong>{money(selected.totalSgst)}</strong></p><p>IGST <strong>{money(selected.totalIgst)}</strong></p><h3>Grand total <strong>{money(selected.grandTotal)}</strong></h3></div>
      <p className="amount-words">{selected.totalInWords}</p>
      <button className="primary-button no-print" onClick={() => window.print()}>Print invoice</button>
    </section>}
  </>;
}
