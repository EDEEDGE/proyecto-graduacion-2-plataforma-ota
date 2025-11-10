const express = require('express');
require('dotenv').config();
//mqtt activado...
const { connectMQTT } = require('./core/mqtt');
connectMQTT();
const path = require('path');
const cors = require('cors');
const { PORT } = require('./conf/config');
const errorHandler = require('./core/errors/errorHandler');
const rutas = require('./routes');

const app = express();
app.use(express.json());

//Permite servir archivos estáticos desde /public
app.use(express.static(path.join(__dirname, '../public')));

app.use('/pg2/api/pruebas', rutas);

app.use('/shared', express.static('/app/shared'));
app.use('/firmware_base', express.static('/app/firmware_base'));

// Manejador de rutas SPA (si abres /html/... directo)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

//manejo de errores
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});