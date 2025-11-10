const prisma = require('../../core/prisma');
const crypto = require('crypto');

function genToken() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Inicializa o registra un ESP32
 * Body: { mac, roomCode, version }
 */
exports.initDevice = async (req, res) => {
  try {
    const { mac, roomCode, version } = req.body;
    if (!mac || !roomCode)
      return res.status(400).json({ error: 'mac y roomCode requeridos' });

    const cleanMac = mac.toLowerCase().replace(/:/g, '');

    // Busca la sala por su código
    const room = await prisma.room.findUnique({ where: { inviteCode: roomCode } });
    if (!room) return res.status(404).json({ error: 'Código de sala inválido' });

    // Busca o crea el dispositivo
    let device = await prisma.device.findUnique({ where: { identifier: cleanMac } });
    if (!device) {
      device = await prisma.device.create({
        data: {
          name: `ESP-${cleanMac.slice(-4)}`,
          identifier: cleanMac,
          token: genToken(),
          userId: 1,
          roomId: room.id,
          status: 'online',
          firmware: version || 'v1.0.0',
          lastSeen: new Date(),
        },
      });
      console.log(`🆕 Nuevo dispositivo registrado: ${device.name}`);
    } else {
      await prisma.device.update({
        where: { id: device.id },
        data: { lastSeen: new Date(), status: 'online' },
      });
      console.log(`🔁 Dispositivo existente conectado: ${device.name}`);
    }

    // Busca el firmware activo o manda el base OTA
    const activeFirmware = await prisma.firmware.findFirst({
      where: { roomId: room.id },
      orderBy: { createdAt: 'desc' },
    });

    const otaPath = activeFirmware
      ? `/shared/builds/${activeFirmware.uploadId}/${activeFirmware.uploadId}.ino.bin`
      : `/shared/builds/base_ota/firmware_ota_ready.ino.bin`;

    res.json({
      ok: true,
      message: 'Dispositivo inicializado correctamente',
      deviceId: device.id,
      token: device.token,
      roomId: room.id,
      ota: otaPath,
    });
  } catch (err) {
    console.error('❌ Error en initDevice:', err);
    res.status(500).json({ error: 'Error interno en initDevice' });
  }
};
