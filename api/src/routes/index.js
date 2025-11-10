const express = require('express');
const uploadRoutes = require('./uploadRoutes');
const compileRoutes = require('./compileRoutes');
const rutas = express.Router();
const authRoutes = require('./auth/auth.routes');
const roomRoutes = require('./rooms/room.routes');
const deviceRoutes = require('./devices/device.routes');
const otaRoutes = require('./ota/ota.routes');

const deviceInitRoutes = require('./devices/device.init.routes');
const deviceStatusRoutes = require('./devices/device.status.routes');
const deviceOtaRoutes = require('./devices/device.ota.routes');

rutas.use('/sketch', uploadRoutes);
rutas.use('/sketch', compileRoutes);

//rutas para autenticacion y salas
rutas.use('/auth', authRoutes);
rutas.use('/rooms', roomRoutes);

// dispositivos
rutas.use('/devices', deviceRoutes);

rutas.use('/ota', otaRoutes); 


rutas.use('/devices', deviceInitRoutes);
rutas.use('/devices', deviceStatusRoutes);
rutas.use('/devices', deviceOtaRoutes);
module.exports = rutas;