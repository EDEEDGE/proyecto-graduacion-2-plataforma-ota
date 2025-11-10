const AppError = require('./AppError');

function errorHandler (err, req, res, _next){
    console.error(`❌ [ERROR] ${err.message}`);

    if(err instanceof AppError){
        return res.status(err.statusCode).json({
            error: true,
            message: err.message,
        });
    }

    return res.status(500).json({
        error: true,
        message: 'Error interno del servidor...',
        details: err.message,
    });
}

module.exports=errorHandler;