require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOMBRE, ADMIN_RUT } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_NOMBRE || !ADMIN_RUT) {
    throw new Error('Faltan ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOMBRE o ADMIN_RUT en el .env');
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { name: ADMIN_NOMBRE, rut: ADMIN_RUT },
    create: {
      email: ADMIN_EMAIL,
      name: ADMIN_NOMBRE,
      rut: ADMIN_RUT,
      passwordHash,
      rol: 'ADMINISTRADOR',
    },
  });

  console.log(`Administrador listo: ${ADMIN_NOMBRE} (${ADMIN_EMAIL})`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
