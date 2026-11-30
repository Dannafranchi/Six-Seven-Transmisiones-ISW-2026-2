const prisma = require('../config/prisma');
const { EstadoEquipo, TipoEquipo } = require('@prisma/client');

const tiposRequeridos = [
  TipoEquipo.CAMARA,
  TipoEquipo.TRIPODE,
  TipoEquipo.MICROFONO,
  TipoEquipo.PANEL_SONIDO,
  TipoEquipo.CABLE,
  TipoEquipo.PANEL_SWITCH,
];

const nombresTipos = {
  [TipoEquipo.CAMARA]: 'cámara',
  [TipoEquipo.TRIPODE]: 'trípode',
  [TipoEquipo.MICROFONO]: 'micrófono',
  [TipoEquipo.PANEL_SONIDO]: 'panel de sonido',
  [TipoEquipo.CABLE]: 'cable',
  [TipoEquipo.PANEL_SWITCH]: 'panel de switch',
};

const incluirEquipos = {
  equipos: {
    orderBy: { createdAt: 'asc' },
  },
};

function errorConEstado(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function presentarKit(kit) {
  const equipos = kit.equipos.map((equipo) => ({
    ...equipo,
    precioCompra: Number(equipo.precioCompra),
  }));

  const equiposDisponibles = equipos.filter(
    (equipo) => equipo.estado === EstadoEquipo.BUENO && equipo.archivadoAt === null,
  );
  const tiposDisponibles = new Set(equiposDisponibles.map((equipo) => equipo.tipo));

  return {
    ...kit,
    equipos,
    completo: tiposRequeridos.every((tipo) => tiposDisponibles.has(tipo)),
  };
}


function armarConexiones(equipoIds) {
  return equipoIds.map((id) => ({ id }));
}

async function validarEquipos(equipoIds, kitIdActual = null) {
  const equipos = await prisma.equipo.findMany({
    where: { id: { in: equipoIds } },
    select: { id: true, tipo: true, estado: true, archivadoAt: true, kitId: true },
  });

  if (equipos.length !== equipoIds.length) {
    throw errorConEstado(404, 'Uno o más equipos seleccionados no existen.');
  }

  const hayNoDisponibles = equipos.some(
    (equipo) => equipo.estado !== EstadoEquipo.BUENO || equipo.archivadoAt !== null,
  );
  if (hayNoDisponibles) {
    throw errorConEstado(409, 'Solo puedes agregar equipos disponibles y no archivados.');
  }

  const hayDeOtroKit = equipos.some(
    (equipo) => equipo.kitId && equipo.kitId !== kitIdActual,
  );
  if (hayDeOtroKit) {
    throw errorConEstado(409, 'Uno o más equipos ya pertenecen a otro kit.');
  }

  const tiposSeleccionados = new Set(equipos.map((equipo) => equipo.tipo));
  const tiposFaltantes = tiposRequeridos.filter((tipo) => !tiposSeleccionados.has(tipo));

  if (tiposFaltantes.length > 0) {
    const nombresFaltantes = tiposFaltantes.map((tipo) => nombresTipos[tipo]);
    throw errorConEstado(
      400,
      `El kit debe incluir al menos un equipo de cada tipo obligatorio. Faltan: ${nombresFaltantes.join(', ')}.`,
    );
  }
}

async function listarKits() {
  const kits = await prisma.kit.findMany({
    orderBy: { createdAt: 'desc' },
    include: incluirEquipos,
  });

  return kits.map(presentarKit);
}

async function crearKit(datos) {
  await validarEquipos(datos.equipoIds);

  const kit = await prisma.kit.create({
    data: {
      nombre: datos.nombre,
      descripcion: datos.descripcion || null,
      equipos: { connect: armarConexiones(datos.equipoIds) }, 
    },
    include: incluirEquipos,
  });

  return presentarKit(kit);
}

async function actualizarKit(id, datos) {
  const kitExistente = await prisma.kit.findUnique({ where: { id } });
  if (!kitExistente) return null;

  await validarEquipos(datos.equipoIds, id);

  const kit = await prisma.kit.update({
    where: { id },
    data: {
      nombre: datos.nombre,
      descripcion: datos.descripcion || null,
      equipos: { set: armarConexiones(datos.equipoIds) }, 
    },
    include: incluirEquipos,
  });

  return presentarKit(kit);
}

async function eliminarKit(id) {
  const kitExistente = await prisma.kit.findUnique({ where: { id } });
  if (!kitExistente) return false;

  await prisma.kit.delete({ where: { id } });
  return true;
}

module.exports = {
  listarKits,
  crearKit,
  actualizarKit,
  eliminarKit,
};