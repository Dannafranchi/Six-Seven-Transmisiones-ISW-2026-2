const express = require('express');
const authController = require('../controllers/auth.controller');
const { validar } = require('../middlewares/validar');
const { loginSchema } = require('../validations/auth.validation');

const router = express.Router();

router.post('/login', validar(loginSchema), authController.iniciarSesion);

module.exports = router;