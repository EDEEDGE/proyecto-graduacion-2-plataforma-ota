const express = require('express');
const {compileSketch} = require('../controllers/compileController');
const rutas = express.Router();

rutas.post('/compile/:id', compileSketch);

module.exports=rutas;