const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

async function iniciarSesion(email, password) {
  const usuario = await prisma.user.findUnique({ where: { email } });

  const passwordCorrecta = usuario && (await bcrypt.compare(password, usuario.passwordHash));

  if (!passwordCorrecta) {
    const error = new Error('Correo o contraseña incorrectos');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, {
    expiresIn: '14d',
  });

  return {
    token,
    usuario: { id: usuario.id, name: usuario.name, email: usuario.email, rol: usuario.rol },
  };
}

module.exports = { iniciarSesion };

