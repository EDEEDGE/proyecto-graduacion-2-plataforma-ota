const jwt = require('jsonwebtoken');
const config = require('../../conf/config');
const prisma = require('../prisma');

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

async function requireRoomAdmin(req, res, next) {
  const { roomId } = req.params;
  const member = await prisma.roomMember.findFirst({
    where: { roomId: Number(roomId), userId: Number(req.user.id) }
  });
  if (!member || member.role !== 'ADMIN')
    return res.status(403).json({ error: 'Solo ADMIN puede realizar esta acción' });
  next();
}

module.exports = { authRequired, requireRoomAdmin };
