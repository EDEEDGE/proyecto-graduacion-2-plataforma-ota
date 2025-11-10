const express = require('express');
const router = express.Router();
const { triggerOTAForRoom } = require('../../controllers/devices/device.ota.controller');

// Activa OTA para una sala específica
router.post('/room/:roomId/trigger', triggerOTAForRoom);

module.exports = router;
