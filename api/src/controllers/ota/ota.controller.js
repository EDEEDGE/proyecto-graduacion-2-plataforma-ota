const prisma = require('../../core/prisma');
const { publishUpdate } = require('../../core/mqtt');
const AppError = require('../../core/errors/AppError');

exports.activateUpdateForRoom = async (req, res, next) => {
    try {
        const { roomId } = req.params;
        const { firmwareId } = req.body;

        const firmware = await prisma.firmware.findUnique({
            where: { id: Number(firmwareId) }
        });
        if (!firmware) return res.status(404).json({ error: 'Firmware no encontrado' });

        const room = await prisma.room.update({
            where: { id: Number(roomId) },
            data: {
                pendingUpdate: true,
                firmwareId: firmware.id,
                updatedAt: new Date()
            }
        });

        // topic por sala
        const topic = `ota/update/room/${room.id}`;
        const binPath = `/shared/builds/${firmware.uploadId}/${firmware.uploadId}.ino.bin`;
        const payload = {
            roomId: room.id,
            firmwareId: firmware.id,
            bin: binPath,
            version: firmware.version || 'v1.0.0'
        };

        publishUpdate(topic, payload);

        res.json({
            message: `✅ OTA activada para sala "${room.name}"`,
            mqttTopic: topic,
            firmware: { id: firmware.id, name: firmware.name, version: firmware.version || 'v1.0.0' }
        });
    } catch (err) {
        console.error(err);
        next(new AppError('Error al activar OTA', 500));
    }
};
