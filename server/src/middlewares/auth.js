const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Debes iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Tu sesión no es válida o expiró, inicia sesión de nuevo' });
  }
}

function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ message: 'No tienes permiso para entrar aquí' });
    }
    next();
  };
}

module.exports = { verificarToken, permitirRoles };