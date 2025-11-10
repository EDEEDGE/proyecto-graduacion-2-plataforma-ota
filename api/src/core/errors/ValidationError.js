const AppError = require('./AppError');

class ValidationError extends AppError{
    constructor(message='Datos inválidos o incompletos...'){
        super(message, 400);
    }
}

module.exports=ValidationError;