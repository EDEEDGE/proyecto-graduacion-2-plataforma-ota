const express = require('express');
const { activateUpdateForRoom } = require('../../controllers/ota/ota.controller');
const { authRequired, requireRoomAdmin } = require('../../core/middlewares/auth');

const rutas = express.Router();

// El ESP usa /ota/update (ya lo tienes). Aquí solo agregamos "activar por sala".
rutas.patch('/activate/:roomId', authRequired, requireRoomAdmin, activateUpdateForRoom);

module.exports = rutas;
