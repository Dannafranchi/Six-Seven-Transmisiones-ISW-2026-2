const usuariosService = require('../services/usuarios.service');

function responderError(res, error, mensaje) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: mensaje });
}

async function listar(req, res) {
  try {
    const usuarios = await usuariosService.listarUsuarios();
    return res.json(usuarios);
  } catch (error) {
    return responderError(res, error, 'No se pudieron listar los usuarios.');
  }
}

async function crear(req, res) {
  try {
    const usuario = await usuariosService.crearUsuario(req.body);
    return res.status(201).json(usuario);
  } catch (error) {
    return responderError(res, error, 'No se pudo crear el usuario.');
  }
}

module.exports = { listar, crear };