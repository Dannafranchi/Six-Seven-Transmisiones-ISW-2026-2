const { z } = require('zod');
const { RolUsuario } = require('@prisma/client');
const rolesAsignables = [RolUsuario.CONTADOR, RolUsuario.TECNICO];

const usuarioSchema = z.object({
  name: z
    .string({ error: 'El nombre es obligatorio.' })
    .trim()
    .min(1, 'El nombre es obligatorio.'),
  email: z.email('El correo no es válido.'),
  rut: z
    .string({ error: 'El RUT es obligatorio.' })
    .trim()
    .regex(/^\d{7,8}-[\dkK]$/, 'El RUT debe tener el formato 12345678-5.'),
  password: z
    .string({ error: 'La contraseña es obligatoria.' })
    .min(5, 'La contraseña debe tener al menos 5 caracteres.'),
    rol: z.enum(rolesAsignables, {
    error: 'Solo puedes crear usuarios con rol Contador o Técnico.',
  }),
}).strict();

module.exports = { usuarioSchema };