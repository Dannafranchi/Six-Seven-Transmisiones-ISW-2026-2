const express = require('express');
const usuariosController = require('../controllers/usuarios.controller');
const { validar } = require('../middlewares/validar');
const { usuarioSchema } = require('../validations/usuarios.validation');

const router = express.Router();

router.get('/', usuariosController.listar);
router.post('/', validar(usuarioSchema), usuariosController.crear);

module.exports = router;