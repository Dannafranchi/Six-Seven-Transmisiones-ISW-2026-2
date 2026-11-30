const prisma = require('../config/prisma');
const { EstadoEquipo } = require('@prisma/client');

const incluirReparaciones = {
  reparaciones: {
    select: {
      id: true,
      fechaInicio: true,
      fechaFin: true,
      costo: true,
      descripcion: true,
    },
  },
};

function presentarEquipo(equipo, kitDesvinculado = null) {
  const reparaciones = equipo.reparaciones ?? [];
  const precioCompra = Number(equipo.precioCompra);
  const costoReparaciones = reparaciones.reduce(
    (total, reparacion) => total + Number(reparacion.costo ?? 0),
    0,
  );

  return {
    ...equipo,
    precioCompra,
    reparaciones: reparaciones.map((reparacion) => ({
      ...reparacion,
      costo: reparacion.costo === null ? null : Number(reparacion.costo),
    })),
    costoReparaciones,
    costoTotal: precioCompra + costoReparaciones,
    ...(kitDesvinculado ? { kitDesvinculado } : {}),
  };
}

function errorConEstado(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buscarEquipoActivo(id) {
  return prisma.equipo.findFirst({
    where: { id, archivadoAt: null },
    select: {
      id: true,
      estado: true,
      precioCompra: true,
      kit: { select: { id: true, nombre: true } },
      reparaciones: {
        orderBy: { fechaInicio: 'desc' },
        select: { id: true, fechaFin: true, costo: true },
      },
    },
  });
}

function buscarReparacionAbierta(equipo) {
  return equipo.reparaciones.find((reparacion) => reparacion.fechaFin === null);
}

function armarInhabilitacion(equipo, fecha, costoUltimaReparacion = 0) {
  const costosAnteriores = equipo.reparaciones.reduce(
    (total, reparacion) => total + BigInt(reparacion.costo?.toFixed(0) ?? '0'),
    0n,
  );
  const precioCompra = BigInt(equipo.precioCompra.toFixed(0));
  const costoReparaciones = costosAnteriores + BigInt(costoUltimaReparacion);

  return {
    fecha,
    precioCompra: precioCompra.toString(),
    costoReparaciones: costoReparaciones.toString(),
    montoPerdida: (precioCompra + costoReparaciones).toString(),
  };
}

async function listarEquipos() {
  const equipos = await prisma.equipo.findMany({
    where: { archivadoAt: null },
    orderBy: { createdAt: 'desc' },
    include: incluirReparaciones,
  });

  return equipos.map((equipo) => presentarEquipo(equipo));
}

async function crearEquipo(datos) {
  const equipo = await prisma.equipo.create({
    data: {
      nombre: datos.nombre,
      modelo: datos.modelo,
      anio: datos.anio ?? null,
      precioCompra: String(datos.precioCompra),
      tipo: datos.tipo,
    },
    include: incluirReparaciones,
  });

  return presentarEquipo(equipo);
}

async function actualizarEquipo(id, datos) {
  const equipo = await buscarEquipoActivo(id);
  if (!equipo) return null;

  const equipoActualizado = await prisma.equipo.update({
    where: { id },
    data: {
      nombre: datos.nombre,
      modelo: datos.modelo,
      anio: datos.anio ?? null,
      precioCompra: String(datos.precioCompra),
      tipo: datos.tipo,
    },
    include: incluirReparaciones,
  });

  return presentarEquipo(equipoActualizado);
}

async function iniciarReparacion(id) {
  const equipo = await buscarEquipoActivo(id);
  if (!equipo) return null;

  if (equipo.estado === EstadoEquipo.EN_REPARACION || buscarReparacionAbierta(equipo)) {
    throw errorConEstado(409, 'El equipo ya tiene una reparación abierta.');
  }

  const equipoActualizado = await prisma.equipo.update({
    where: { id },
    data: {
      estado: EstadoEquipo.EN_REPARACION,
      kitId: null, // saca del kit
      reparaciones: { create: { fechaInicio: new Date() } },
    },
    include: incluirReparaciones,
  });

  return presentarEquipo(equipoActualizado, equipo.kit);
}

async function cerrarReparacion(id, datos) {
  const equipo = await buscarEquipoActivo(id);
  if (!equipo) return null;

  const reparacionAbierta = buscarReparacionAbierta(equipo);
  if (!reparacionAbierta || equipo.estado !== EstadoEquipo.EN_REPARACION) {
    throw errorConEstado(409, 'El equipo no tiene una reparación abierta.');
  }

  const fechaFin = new Date();
  const quedaBueno = datos.estadoFinal === EstadoEquipo.BUENO;
  const quedaInhabilitado = datos.estadoFinal === EstadoEquipo.INHABILITADO;

  const equipoActualizado = await prisma.equipo.update({
    where: { id },
    data: {
      estado: datos.estadoFinal,
      reparaciones: {
        update: {
          where: { id: reparacionAbierta.id },
          data: { fechaFin, costo: String(datos.costo) },
        },
      },
      ...(quedaBueno ? {} : { kitId: null }),
      ...(quedaInhabilitado
        ? { inhabilitaciones: { create: armarInhabilitacion(equipo, fechaFin, datos.costo) } }
        : {}),
    },
    include: incluirReparaciones,
  });

  return presentarEquipo(equipoActualizado, quedaBueno ? null : equipo.kit);
}

async function archivarEquipo(id) {
  const equipo = await buscarEquipoActivo(id);
  if (!equipo) return false;

  if (equipo.estado === EstadoEquipo.EN_REPARACION || buscarReparacionAbierta(equipo)) {
    throw errorConEstado(409, 'Primero debes cerrar la reparación del equipo.');
  }

  await prisma.equipo.update({
    where: { id },
    data: { archivadoAt: new Date(), kitId: null },
  });

  return true;
}

const estadosDirectos = [EstadoEquipo.BUENO, EstadoEquipo.INHABILITADO];

async function inhabilitarEquipo(equipo) {
  const actualizado = await prisma.equipo.update({
    where: { id: equipo.id },
    data: {
      estado: EstadoEquipo.INHABILITADO,
      kitId: null,
      inhabilitaciones: { create: armarInhabilitacion(equipo, new Date()) },
    },
    include: incluirReparaciones,
  });

  return presentarEquipo(actualizado, equipo.kit);
}

async function habilitarEquipo(equipo) {
  const actualizado = await prisma.equipo.update({
    where: { id: equipo.id },
    data: { estado: EstadoEquipo.BUENO },
    include: incluirReparaciones,
  });

  return presentarEquipo(actualizado);
}

async function cambiarEstadoDirecto(id, estadoNuevo) {
  const equipo = await buscarEquipoActivo(id);
  if (!equipo) return null;

  if (equipo.estado === EstadoEquipo.EN_REPARACION || buscarReparacionAbierta(equipo)) {
    throw errorConEstado(409, 'Primero debes cerrar la reparación abierta.');
  }

  const cambioPermitido =
    estadosDirectos.includes(estadoNuevo) && estadoNuevo !== equipo.estado;

  if (!cambioPermitido) {
    throw errorConEstado(409, 'Ese cambio de estado no está permitido directamente.');
  }

  if (estadoNuevo === EstadoEquipo.INHABILITADO) return inhabilitarEquipo(equipo);

  return habilitarEquipo(equipo);
}

module.exports = {
  listarEquipos,
  crearEquipo,
  actualizarEquipo,
  iniciarReparacion,
  cerrarReparacion,
  archivarEquipo,
  cambiarEstadoDirecto,
};