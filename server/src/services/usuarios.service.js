const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const datosPublicos = {
  id: true,
  name: true,
  email: true,
  rut: true,
  rol: true,
};

function errorConEstado(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function listarUsuarios() {
  return prisma.user.findMany({
    select: datosPublicos,
    orderBy: { name: 'asc' },
  });
}

async function crearUsuario(datos) {
  const passwordHash = await bcrypt.hash(datos.password, 10);

  try {
    return await prisma.user.create({
      data: {
        name: datos.name,
        email: datos.email,
        rut: datos.rut,
        rol: datos.rol,
        passwordHash,
      },
      select: datosPublicos,
    });
  } catch (error) {
    if (error.code === 'P2002') {
      const campoRepetido = error.meta?.target?.includes('rut') ? 'RUT' : 'correo';
      throw errorConEstado(409, `Ya existe un usuario con ese ${campoRepetido}.`);
    }
    throw error;
  }
}

module.exports = { listarUsuarios, crearUsuario };