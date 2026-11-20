// middleware.js
// Logger, requireAuth, notFound, dan errorHandler
// Untuk tugas Midterm ExpressJS - Pemrograman Berbasis Platform TI25I

// Logger middleware: print method dan URL setiap request
function logger(req, res, next) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
}

// requireAuth middleware: proteksi DELETE route menggunakan header token
// Header yang diharapkan: Authorization: Bearer <token>
function requireAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Missing or invalid authentication token',
            error: 'MISSING_TOKEN'
        });
    }
    const token = authHeader.split(' ')[1];
    if (!token || token.length === 0) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Token is required',
            error: 'EMPTY_TOKEN'
        });
    }
    next();
}

// notFound handler: 404 untuk URL yang tidak dikenal
function notFound(req, res, next) {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
        error: 'NOT_FOUND'
    });
}

// errorHandler: 4-parameter error handler, harus diletakkan terakhir
// Signature: (err, req, res, next)
function errorHandler(err, req, res, next) {
    console.error('Error:', err.message);
    
    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    
    res.status(statusCode).json({
        success: false,
        message: message,
        error: err.code || 'INTERNAL_SERVER_ERROR'
    });
}

module.exports = {
    logger,
    requireAuth,
    notFound,
    errorHandler
};
