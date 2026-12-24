export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'API route not found' });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.name === 'ZodError') {
    return res.status(400).json({ success: false, message: error.issues.map(item => item.message).join(', ') });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'This value already exists' });
  }
  res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : 'Something went wrong on the server'
  });
}
