const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');
const authRouter = require('./routes/auth.routes');
const { verificarToken, permitirRoles } = require('./middlewares/auth');

const gastosRouter = require('./routes/gastos.routes');
const resumenRouter = require('./routes/resumen.routes');
const { CARPETA_COMPROBANTES } = require('./config/comprobantes');

const equiposRouter = require('./routes/equipos.routes');
const kitsRouter = require('./routes/kits.routes');
const mermasRouter = require('./routes/mermas.routes');

const usuariosRouter = require('./routes/usuarios.routes');

const accesoFinanzas = [verificarToken, permitirRoles('ADMINISTRADOR', 'CONTADOR')];
const accesoInventario = [verificarToken, permitirRoles('ADMINISTRADOR', 'TECNICO')];
const accesoAdministrador = [verificarToken, permitirRoles('ADMINISTRADOR')];

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api/auth', authRouter);

app.use('/api/gastos', accesoFinanzas, gastosRouter);
app.use('/api/resumen', accesoFinanzas, resumenRouter);
app.use('/api/comprobantes', express.static(CARPETA_COMPROBANTES));

app.use('/api/equipos', accesoInventario, equiposRouter);
app.use('/api/kits', accesoInventario, kitsRouter);
app.use('/api/mermas', accesoInventario, mermasRouter);

app.use('/api/usuarios', accesoAdministrador, usuariosRouter);

module.exports = app;