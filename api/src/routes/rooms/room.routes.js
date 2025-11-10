const express = require('express');
const router = express.Router();
const { authRequired } = require('../../core/middlewares/auth');
const { createRoom, myRooms } = require('../../controllers/rooms/roomController');
const { getRoomFirmwares } = require('../../controllers/rooms/roomfirmware.controller');

router.use(authRequired);
router.post('/', createRoom);
router.get('/mine', myRooms);

// Nueva ruta: listar firmwares asociados a una sala
router.get('/:roomId/firmwares', getRoomFirmwares);

module.exports = router;
