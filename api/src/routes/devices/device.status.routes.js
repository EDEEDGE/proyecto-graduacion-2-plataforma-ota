const express = require('express');
const router = express.Router();
const C = require('../../controllers/devices/device.status.controller');

// Rutas públicas usadas por ESP
router.patch('/:identifier/status', C.updateStatus);

// Rutas usadas por panel o monitoreo
router.get('/status', C.getStatusByToken);

module.exports = router;
