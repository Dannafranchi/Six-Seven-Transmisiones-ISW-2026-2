const authService = require('../services/auth.service');

async function iniciarSesion(req, res) {
  try {
    const resultado = await authService.iniciarSesion(req.body.email, req.body.password);
    res.json(resultado);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.error('Error al iniciar sesión', error);
    res.status(500).json({ message: 'No se pudo iniciar sesión' });
  }
}

module.exports = { iniciarSesion };