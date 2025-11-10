const prisma = require('../../core/prisma');

/**
 * 🔹 Listar todos los firmwares asociados a una sala
 * Endpoint: GET /rooms/:roomId/firmwares
 */
exports.getRoomFirmwares = async (req, res) => {
    try {
        const { roomId } = req.params;

        if (!roomId) {
            return res.status(400).json({ error: 'roomId requerido' });
        }

        // Verifica si el usuario pertenece a la sala
        const member = await prisma.roomMember.findFirst({
            where: {
                roomId: Number(roomId),
                userId: req.user.id
            }
        });

        if (!member) {
            return res.status(403).json({ error: 'No tienes acceso a esta sala' });
        }

        // Obtiene todos los firmwares de la sala
        const firmwares = await prisma.firmware.findMany({
            where: { roomId: Number(roomId) },
            select: {
                id: true,
                uploadId: true,
                name: true,
                path: true,
                version: true,
                type: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({
            ok: true,
            roomId: Number(roomId),
            count: firmwares.length,
            firmwares
        });
    } catch (err) {
        console.error('Error en getRoomFirmwares:', err);
        res.status(500).json({ error: 'Error al obtener los firmwares de la sala' });
    }
};
