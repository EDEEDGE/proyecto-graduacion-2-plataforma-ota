const express = require('express');
const {uploadMiddleware, handleUpload} = require('../controllers/uploadController');
const { authRequired } = require('../core/middlewares/auth');
const rutas = express.Router();

rutas.post('/upload', authRequired,uploadMiddleware, handleUpload);

module.exports = rutas;