const prisma = require('../../core/prisma');
const crypto = require('crypto');

/**
 * Helper: genera token seguro para el dispositivo
 */
function genDeviceToken() {
    return crypto.randomBytes(16).toString('hex'); // 32 chars
}

/**
 * 1) Crear dispositivo (por usuario autenticado)
 *    - Creador = req.user.id
 *    - Puede venir con roomId (opcional)
 * Body: { name, identifier, roomId? }
 */
async function createDevice(req, res) {
    try {
        const { name, identifier, roomId } = req.body;
        if (!name || !identifier) {
            return res.status(400).json({ error: 'name e identifier son requeridos' });
        }

        const token = genDeviceToken();

        const device = await prisma.device.create({
            data: {
                name,
                identifier,
                token,
                userId: req.user.id,
                roomId: roomId ? Number(roomId) : null,
                status: 'registered',
            },
            select: { id: true, name: true, identifier: true, token: true, roomId: true },
        });

        res.status(201).json(device);
    } catch (e) {
        if (e.code === 'P2002') {
            return res.status(409).json({ error: 'identifier ya existe' });
        }
        console.error(e);
        res.status(500).json({ error: 'Error al crear dispositivo' });
    }
}

/**
 * 2) Lista de dispositivos del usuario autenticado
 */
async function myDevices(req, res) {
    const devices = await prisma.device.findMany({
        where: { userId: req.user.id },
        select: {
            id: true, name: true, identifier: true, firmware: true, status: true, roomId: true, lastSeen: true,
        },
        orderBy: { id: 'desc' },
    });
    res.json(devices);
}

/**
 * 3) Asignar dispositivo a una sala (solo ADMIN de esa sala)
 * params: deviceId, roomId
 */
async function assignToRoom(req, res) {
    const { deviceId, roomId } = req.params;

    // verifica que sea admin de la sala
    const membership = await prisma.roomMember.findFirst({
        where: { roomId: Number(roomId), userId: req.user.id },
    });
    if (!membership || membership.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Solo ADMIN puede asignar a esta sala' });
    }

    const updated = await prisma.device.update({
        where: { id: Number(deviceId) },
        data: { roomId: Number(roomId) },
        select: { id: true, name: true, roomId: true },
    });

    res.json({ ok: true, message: 'Dispositivo asignado', device: updated });
}

/**
 * 4) Quitar dispositivo de una sala (solo ADMIN de esa sala)
 * params: deviceId
 */
async function removeFromRoom(req, res) {
    const { deviceId } = req.params;

    const device = await prisma.device.findUnique({
        where: { id: Number(deviceId) },
        include: { room: { include: { members: true } } },
    });
    if (!device) return res.status(404).json({ error: 'No existe el dispositivo' });

    const isAdmin = device.room?.members.some(
        (m) => m.userId === req.user.id && m.role === 'ADMIN'
    );
    if (!isAdmin) return res.status(403).json({ error: 'No autorizado (solo ADMIN de la sala actual)' });

    const updated = await prisma.device.update({
        where: { id: Number(deviceId) },
        data: { roomId: null },
        select: { id: true, name: true, roomId: true },
    });

    res.json({ ok: true, message: 'Dispositivo desvinculado', device: updated });
}

/**
 * 5) Registrar automáticamente un ESP con MAC + código de sala (inviteCode)
 *    - Para NO programar el token manualmente
 * Body: { mac, roomCode }
 */
async function autoRegister(req, res) {
    try {
        const { mac, roomCode } = req.body;
        if (!mac || !roomCode)
            return res.status(400).json({ error: 'mac y roomCode requeridos' });

        // 🔹 Limpia la MAC: sin “:” y en minúsculas
        const cleanMac = mac.toLowerCase().replace(/:/g, '');

        const room = await prisma.room.findUnique({ where: { inviteCode: roomCode } });
        if (!room) return res.status(404).json({ error: 'Código de sala inválido' });

        // 🔹 Busca o crea el dispositivo
        let device = await prisma.device.findUnique({ where: { identifier: cleanMac } });

        if (!device) {
            device = await prisma.device.create({
                data: {
                    name: `ESP-${cleanMac.slice(-4)}`,
                    identifier: cleanMac,
                    token: genDeviceToken(),
                    userId: req.user?.id ?? 1,
                    roomId: room.id,
                    status: 'registered',
                },
            });
        } else if (!device.roomId) {
            device = await prisma.device.update({
                where: { id: device.id },
                data: { roomId: room.id },
            });
        }

        // 🔹 Buscar firmware más reciente de la sala (si existe)
        const latestFirmware = await prisma.firmware.findFirst({
            where: { roomId: room.id },
            orderBy: { createdAt: 'desc' },
        });

        // 🔹 Si no hay, usa el firmware base
        const defaultFirmwarePath = '/shared/builds/base_ota/firmware_ota_ready.ino.bin';
        const binPath = latestFirmware
            ? `/shared/builds/${latestFirmware.uploadId}/${latestFirmware.uploadId}.ino.bin`
            : defaultFirmwarePath;

        // 🔹 Publicar OTA automática por MQTT
        const { publishUpdate } = require('../../core/mqtt');
        const topic = `ota/update/room/${room.id}`;
        const payload = {
            roomId: room.id,
            firmwareId: latestFirmware?.id ?? 0,
            bin: binPath,
            version: latestFirmware?.version || 'v1.0.0',
        };

        publishUpdate(topic, payload);
        console.log(`📡 OTA publicada automáticamente para sala ${room.id}`);

        // 🔹 Responder al ESP
        res.json({
            ok: true,
            message: 'Dispositivo registrado y OTA enviada',
            deviceId: device.id,
            token: device.token,
            roomId: device.roomId,
            ota: binPath,
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Error en autoRegister' });
    }
}


/**
 * 6) Verificación pública para ESP por token (header: token)
 *    => el ESP “se presenta” y recibe info mínima
 */
async function verifyToken(req, res) {
    const token = req.headers['token'];
    if (!token) return res.status(401).json({ error: 'Token requerido' });

    const device = await prisma.device.findUnique({
        where: { token },
        select: { id: true, identifier: true, firmware: true, roomId: true },
    });
    if (!device) return res.status(404).json({ error: 'Token inválido o eliminado' });

    res.json({ ok: true, device });
}

/**
 * 7) Actualizar estado del ESP por identifier (p. ej., al iniciar o keep-alive)
 * Body: { firmware?, status? }
 */
/**
 * 7) Actualizar estado del ESP por identifier (p. ej., al iniciar o keep-alive)
 * Body: { firmware?, status? }
 */
async function updateStatus(req, res) {
    let { identifier } = req.params;
    const { firmware, status } = req.body;

    // 🔹 Limpia la MAC: sin “:” y minúsculas
    identifier = identifier.toLowerCase().replace(/:/g, '');

    const device = await prisma.device.findUnique({ where: { identifier } });
    if (!device) {
        console.warn(`⚠️ Dispositivo no encontrado para identifier: ${identifier}`);
        return res.status(404).json({ error: 'Dispositivo no encontrado en la base de datos' });
    }

    const updated = await prisma.device.update({
        where: { identifier },
        data: {
            firmware: firmware ?? undefined,
            status: status ?? undefined,
            lastSeen: new Date(),
        },
        select: { id: true, name: true, firmware: true, status: true, lastSeen: true },
    });

    res.json({ ok: true, device: updated });
}




/**
 * 8) (Opcional) Listar dispositivos de una sala (miembros pueden ver)
 */
async function listByRoom(req, res) {
    const { roomId } = req.params;

    // debe ser miembro de la sala
    const isMember = await prisma.roomMember.findFirst({
        where: { roomId: Number(roomId), userId: req.user.id },
    });
    if (!isMember) return res.status(403).json({ error: 'No eres miembro de esta sala' });

    const devices = await prisma.device.findMany({
        where: { roomId: Number(roomId) },
        select: { id: true, name: true, identifier: true, firmware: true, status: true, lastSeen: true },
        orderBy: { id: 'desc' },
    });

    res.json(devices);
}

module.exports = {
    createDevice,
    myDevices,
    assignToRoom,
    removeFromRoom,
    autoRegister,
    verifyToken,
    updateStatus,
    listByRoom,
};