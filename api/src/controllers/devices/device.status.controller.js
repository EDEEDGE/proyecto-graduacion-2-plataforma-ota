const prisma = require('../../core/prisma');

/**
 * Actualiza el estado reportado por el ESP (cada X minutos)
 * Body: { status, firmware }
 */
exports.updateStatus = async (req, res) => {
  try {
    const { identifier } = req.params;
    const { status, firmware } = req.body;

    const device = await prisma.device.update({
      where: { identifier },
      data: {
        status: status || 'online',
        firmware: firmware || undefined,
        lastSeen: new Date(),
      },
    });

    res.json({ ok: true, message: 'Estado actualizado', device });
  } catch (err) {
    console.error('❌ Error en updateStatus:', err);
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
};

/**
 * Obtiene el estado actual de un dispositivo por token (usado por app web o admin)
 * Header: token (token del ESP)
 */
exports.getStatusByToken = async (req, res) => {
  try {
    const token = req.headers['token'];
    if (!token) return res.status(401).json({ error: 'Token requerido' });

    const device = await prisma.device.findUnique({
      where: { token },
      select: { id: true, name: true, status: true, firmware: true, lastSeen: true, roomId: true },
    });
    if (!device) return res.status(404).json({ error: 'Dispositivo no encontrado' });

    res.json({ ok: true, device });
  } catch (err) {
    console.error('❌ Error en getStatusByToken:', err);
    res.status(500).json({ error: 'Error al obtener estado' });
  }
};
