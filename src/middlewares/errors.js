export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

export const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Email in use' });
  }
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.message });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? 'Server error' : err.message,
  });
};
