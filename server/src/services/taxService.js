const roundMoney = value => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateOrder(items, customerState) {
  const sellerState = process.env.SELLER_STATE || 'Madhya Pradesh';
  const sameState = customerState.trim().toLowerCase() === sellerState.trim().toLowerCase();

  let subtotal = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  const calculatedItems = items.map(item => {
    const taxableValue = roundMoney(item.quantity * item.rate);
    const taxAmount = roundMoney(taxableValue * item.gstRate / 100);
    const cgst = sameState ? roundMoney(taxAmount / 2) : 0;
    const sgst = sameState ? roundMoney(taxAmount - cgst) : 0;
    const igst = sameState ? 0 : taxAmount;
    const lineTotal = roundMoney(taxableValue + cgst + sgst + igst);

    subtotal += taxableValue;
    totalCgst += cgst;
    totalSgst += sgst;
    totalIgst += igst;

    return { ...item, taxableValue, cgst, sgst, igst, lineTotal };
  });

  subtotal = roundMoney(subtotal);
  totalCgst = roundMoney(totalCgst);
  totalSgst = roundMoney(totalSgst);
  totalIgst = roundMoney(totalIgst);

  return {
    items: calculatedItems,
    subtotal,
    totalCgst,
    totalSgst,
    totalIgst,
    grandTotal: roundMoney(subtotal + totalCgst + totalSgst + totalIgst)
  };
}
