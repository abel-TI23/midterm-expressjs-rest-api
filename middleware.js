// middleware.js - Custom Middleware Collection

// 1. Logger Middleware: mencatat method dan URL setiap request yang masuk
const logger = (req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] [${req.method}] ${req.originalUrl}`);
  next();
};

// 2. Authentication Middleware: memproteksi route DELETE menggunakan header token
const requireAuth = (req, res, next) => {
  const token = req.headers['x-auth-token'];

  // Validasi token (contoh token sederhana: 'admin123')
  if (!token || token !== 'admin123') {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak: Header x-auth-token tidak ada atau tidak valid (Gunakan: admin123)'
    });
  }
  next();
};

// 3. 404 Not Found Handler: menangani URL yang tidak terdaftar di route
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan pada server ini`
  });
};

// 4. Global Error Handler (4 parameters): menangani error yang dilempar dari async route
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isErrObj = err !== null && typeof err === 'object';

  if (
    err instanceof SyntaxError &&
    (err.type === 'entity.parse.failed' || (err.status === 400 && 'body' in err))
  ) {
    return res.status(400).json({
      success: false,
      error: 'Format JSON pada request body tidak valid'
    });
  }

  if (isErrObj && err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: 'Ukuran payload JSON melebihi batas maksimum'
    });
  }

  if (isErrObj && err.type === 'encoding.unsupported') {
    return res.status(415).json({
      success: false,
      error: 'Encoding request body tidak didukung'
    });
  }

  const rawStatus = isErrObj ? (err.status ?? err.statusCode) : undefined;
  const status =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600
      ? rawStatus
      : 500;

  if (status >= 500) {
    console.error('[SERVER ERROR]', err);
    return res.status(status).json({
      success: false,
      error: 'Terjadi kesalahan internal pada server'
    });
  }

  return res.status(status).json({
    success: false,
    error: (isErrObj && typeof err.message === 'string' && err.message) || 'Permintaan tidak valid'
  });
};

module.exports = {
  logger,
  requireAuth,
  notFound,
  errorHandler
};
