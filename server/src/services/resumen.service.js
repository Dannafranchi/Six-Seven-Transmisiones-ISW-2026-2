const prisma = require('../config/prisma');

const UN_DIA = 24 * 60 * 60 * 1000;
const formatoFechaChile = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' });

function rangoDelMes(mes) {
  const [anio, numeroMes] = mes.split('-').map(Number);
  return {
    gte: new Date(Date.UTC(anio, numeroMes - 1, 1)),
    lt: new Date(Date.UTC(anio, numeroMes, 1)),
  };
}

function ocurrioEnElMes(instante, mes) {
  return formatoFechaChile.format(instante).startsWith(mes);
}

function sumar(lista, campo) {
  return lista.reduce((total, item) => total + Number(item[campo]), 0);
}

function calcularTransmision(transmision) {
  const monetarios = transmision.auspicios.filter((auspicio) => auspicio.tipo === 'MONETARIO');
  const cobro = Number(transmision.valor);
  const auspicios = sumar(monetarios, 'valor');
  const ingresos = cobro + auspicios;
  const gastos = sumar(transmision.gastos, 'valor');
  const remuneraciones = sumar(transmision.asignaciones, 'pago');

  return {
    id: transmision.id,
    nombre: transmision.nombre,
    fecha: transmision.fecha,
    cobro,
    auspicios,
    ingresos,
    gastos,
    remuneraciones,
    ganancia: ingresos - gastos - remuneraciones,
  };
}

async function obtenerPerdidas(mes, fecha) {
  const rangoAmpliado = { gte: fecha.gte, lt: new Date(fecha.lt.getTime() + UN_DIA) };
  const equipo = { select: { nombre: true, tipo: true } };

  const [inhabilitaciones, reparaciones] = await Promise.all([
    prisma.inhabilitacionEquipo.findMany({
      where: { fecha: rangoAmpliado },
      select: { id: true, fecha: true, precioCompra: true, equipo },
    }),
    prisma.reparacionEquipo.findMany({
      where: { fechaFin: rangoAmpliado, costo: { not: null } },
      select: { id: true, fechaFin: true, costo: true, equipo },
    }),
  ]);

  const equiposInhabilitados = inhabilitaciones
    .filter((evento) => ocurrioEnElMes(evento.fecha, mes))
    .map((evento) => ({
      id: evento.id,
      motivo: 'INHABILITADO',
      fecha: evento.fecha,
      equipo: evento.equipo.nombre,
      tipoEquipo: evento.equipo.tipo,
      monto: Number(evento.precioCompra),
    }));

  const reparacionesDelMes = reparaciones
    .filter((reparacion) => ocurrioEnElMes(reparacion.fechaFin, mes))
    .map((reparacion) => ({
      id: reparacion.id,
      motivo: 'REPARACION',
      fecha: reparacion.fechaFin,
      equipo: reparacion.equipo.nombre,
      tipoEquipo: reparacion.equipo.tipo,
      monto: Number(reparacion.costo),
    }));

  const detalle = [...equiposInhabilitados, ...reparacionesDelMes].sort((a, b) => a.fecha - b.fecha);

  return {
    equiposInhabilitados: { cantidad: equiposInhabilitados.length, total: sumar(equiposInhabilitados, 'monto') },
    reparaciones: { cantidad: reparacionesDelMes.length, total: sumar(reparacionesDelMes, 'monto') },
    total: sumar(detalle, 'monto'),
    detalle,
  };
}

async function obtenerResumen(mes) {
  const fecha = rangoDelMes(mes);

  const [transmisionesDelMes, gastosGeneralesPorTipo, perdidas] = await Promise.all([
    prisma.transmision.findMany({
      where: { fecha },
      orderBy: { fecha: 'asc' },
      include: {
        auspicios: { select: { tipo: true, valor: true } },
        gastos: { select: { valor: true } },
        asignaciones: { select: { pago: true } },
      },
    }),
    prisma.gasto.groupBy({
      by: ['tipo'],
      where: { transmisionId: null, fecha },
      _sum: { valor: true },
      orderBy: { tipo: 'asc' },
    }),
    obtenerPerdidas(mes, fecha),
  ]);

  const transmisiones = transmisionesDelMes.map(calcularTransmision);

  const canjes = transmisionesDelMes
    .flatMap((transmision) => transmision.auspicios)
    .filter((auspicio) => auspicio.tipo === 'CANJE');

  const gastosGenerales = gastosGeneralesPorTipo.map((grupo) => ({
    tipo: grupo.tipo,
    total: Number(grupo._sum.valor),
  }));

  const ingresos = {
    cobros: sumar(transmisiones, 'cobro'),
    auspicios: sumar(transmisiones, 'auspicios'),
    total: sumar(transmisiones, 'ingresos'),
  };

  const costos = {
    gastosTransmision: sumar(transmisiones, 'gastos'),
    remuneraciones: sumar(transmisiones, 'remuneraciones'),
  };
  costos.total = costos.gastosTransmision + costos.remuneraciones;

  const resultadoTransmisiones = ingresos.total - costos.total;
  const totalGastosGenerales = sumar(gastosGenerales, 'total');
  const utilidad = resultadoTransmisiones - totalGastosGenerales - perdidas.total;
  const margen = ingresos.total ? Math.round((utilidad / ingresos.total) * 1000) / 10 : null;

  return {
    mes,
    ingresos,
    costos,
    resultadoTransmisiones,
    gastosGenerales: { detalle: gastosGenerales, total: totalGastosGenerales },
    perdidas,
    utilidad,
    margen,
    canjes: { cantidad: canjes.length, total: sumar(canjes, 'valor') },
    transmisiones,
  };
}

module.exports = { obtenerResumen };