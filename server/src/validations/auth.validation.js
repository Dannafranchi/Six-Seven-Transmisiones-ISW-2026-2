const { z } = require('zod');

const loginSchema = z.object({
  email: z.email('El correo no es válido'),
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria'),
});

module.exports = { loginSchema };