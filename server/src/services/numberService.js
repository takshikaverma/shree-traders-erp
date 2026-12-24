import Counter from '../models/Counter.js';

export async function nextDocumentNumber(prefix) {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return `${prefix}-${year}-${String(counter.value).padStart(4, '0')}`;
}
