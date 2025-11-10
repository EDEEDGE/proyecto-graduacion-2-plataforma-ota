const prisma = require('../../core/prisma');
const { publishUpdate } = require('../../core/mqtt');

exports.triggerOTAForRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { firmwareId } = req.body;

    const firmware = await prisma.firmware.findUnique({ where: { id: Number(firmwareId) } });
    if (!firmware) return res.status(404).json({ error: 'Firmware no encontrado' });

    const room = await prisma.room.update({
      where: { id: Number(roomId) },
      data: { pendingUpdate: true, firmwareId: firmware.id, updatedAt: new Date() },
    });

    const topic = `ota/update/room/${room.id}`;
    const binPath = `/shared/builds/${firmware.uploadId}/${firmware.uploadId}.ino.bin`;
    const payload = {
      roomId: room.id,
      firmwareId: firmware.id,
      bin: binPath,
      version: firmware.version || 'v1.0.0',
    };

    publishUpdate(topic, payload);
    console.log(`📢 OTA publicada en MQTT -> ${topic}`);

    res.json({
      ok: true,
      message: `OTA activada para sala "${room.name}"`,
      mqttTopic: topic,
      firmware: { id: firmware.id, name: firmware.name, version: firmware.version },
    });
  } catch (err) {
    console.error('❌ Error en triggerOTAForRoom:', err);
    res.status(500).json({ error: 'Error al activar OTA' });
  }
};
