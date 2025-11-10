const prisma = require('../../core/prisma');
const crypto = require('crypto');

function genInvite() {
  return crypto.randomBytes(5).toString('hex');
}

async function createRoom(req, res) {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Nombre requerido' });

  const inviteCode = genInvite();
  const inviteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const room = await prisma.room.create({
    data: {
      name,
      description,
      inviteCode,
      inviteExpiresAt,
      members: { create: { userId: req.user.id, role: 'ADMIN' } }
    },
    include: { members: true }
  });

  res.status(201).json(room);
}

async function myRooms(req, res) {
  const rooms = await prisma.room.findMany({
    where: { members: { some: { userId: req.user.id } } },
    select: { id: true, name: true, inviteCode: true, description: true }
  });
  res.json(rooms);
}

module.exports = { createRoom, myRooms };
