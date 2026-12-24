const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function underThousand(number) {
  let value = number;
  const words = [];

  if (value >= 100) {
    words.push(`${ones[Math.floor(value / 100)]} Hundred`);
    value %= 100;
  }
  if (value >= 10 && value <= 19) {
    words.push(teens[value - 10]);
    value = 0;
  } else if (value >= 20) {
    words.push(tens[Math.floor(value / 10)]);
    value %= 10;
  }
  if (value > 0) words.push(ones[value]);
  return words.join(' ');
}

function integerToIndianWords(number) {
  if (number === 0) return 'Zero';

  let value = Math.floor(number);
  const parts = [];

  const crore = Math.floor(value / 10000000);
  value %= 10000000;
  const lakh = Math.floor(value / 100000);
  value %= 100000;
  const thousand = Math.floor(value / 1000);
  value %= 1000;

  if (crore) parts.push(`${underThousand(crore)} Crore`);
  if (lakh) parts.push(`${underThousand(lakh)} Lakh`);
  if (thousand) parts.push(`${underThousand(thousand)} Thousand`);
  if (value) parts.push(underThousand(value));

  return parts.join(' ');
}

export function amountInWords(amount) {
  const paiseTotal = Math.round(Number(amount) * 100);
  const rupees = Math.floor(paiseTotal / 100);
  const paise = paiseTotal % 100;

  let result = `Rupees ${integerToIndianWords(rupees)}`;
  if (paise) result += ` and ${integerToIndianWords(paise)} Paise`;
  return `${result} Only`;
}
