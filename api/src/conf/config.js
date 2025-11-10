require('dotenv').config();
const path = require('path');

module.exports = {
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(__dirname, '../../shared/uploads'),
    CLI_HOST: process.env.CLI_HOST || 'http://cli:4000',
    JWT_SECRET: process.env.JWT_SECRET || 'clave_secreta_predeterminada',
    JWT_EXPIRES: process.env.JWT_EXPIRES || '1d',
    DATABASE_URL: process.env.DATABASE_URL
};