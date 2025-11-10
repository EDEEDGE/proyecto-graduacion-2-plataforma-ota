const router = require('express').Router();
const { authRequired } = require('../../core/middlewares/auth');
const C = require('../../controllers/devices/device.controller');

// ---- Rutas públicas para ESP (no requieren JWT de usuario) ----
router.post('/verify', C.verifyToken);            // header: token
router.post('/register', C.autoRegister);         // body: { mac, roomCode }
router.patch('/:identifier/status', C.updateStatus); // body: { firmware?, status? }

// ---- Rutas protegidas (panel web) ----
router.use(authRequired);
router.post('/', C.createDevice);                 // crear device (genera token)
router.get('/mine', C.myDevices);                 // mis devices
router.get('/room/:roomId', C.listByRoom);        // devices de una sala (si eres miembro)
router.patch('/:deviceId/assign/:roomId', C.assignToRoom); // solo ADMIN de la sala
router.patch('/:deviceId/remove', C.removeFromRoom);

module.exports = router;