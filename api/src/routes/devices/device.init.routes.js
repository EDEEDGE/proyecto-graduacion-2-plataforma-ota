const express = require('express');
const router = express.Router();
const { initDevice } = require('../../controllers/devices/device.init.controller');

// Ruta pública para inicializar/registrar ESP
router.post('/init', initDevice);

module.exports = router;
