import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { Alert, Card, Col, Row, Skeleton, Typography } from 'antd';
import {
  ArrowRight,
  Boxes,
  Monitor,
  PieChart,
  Receipt,
  Trash2,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { obtenerResumen } from '../services/resumen.api';
import { obtenerEquipos } from '../services/equipos.api';
import { obtenerKits } from '../services/kits.api';
import { formatearPesos } from '../components/resumen/estadoResultados';
import { obtenerUsuario } from '../utils/sesion';
import { ACCESO } from '../utils/permisos';

dayjs.locale('es');

const estiloTarjeta = {
  height: '100%',
  borderRadius: 12,
  boxShadow: '0 2px 10px rgba(15,23,42,.06)',
};

// Igual que en el Sidebar: cada acceso dice qué roles lo pueden ver
const accesosRapidos = [
  {
    title: 'Equipos',
    description: 'Administra el inventario',
    path: '/inventario/equipos',
    icon: Monitor,
    color: '#3734e2',
    background: '#e6f4ff',
    roles: ACCESO.inventario,
  },
  {
    title: 'Kits',
    description: 'Organiza tus configuraciones',
    path: '/inventario/kits',
    icon: Boxes,
    color: '#722ed1',
    background: '#f9f0ff',
    roles: ACCESO.inventario,
  },
  {
    title: 'Mermas',
    description: 'Revisa pérdidas y reparaciones',
    path: '/inventario/mermas',
    icon: Trash2,
    color: '#cf1322',
    background: '#fff1f0',
    roles: ACCESO.inventario,
  },
  {
    title: 'Gastos',
    description: 'Registra costos operativos',
    path: '/finanzas/gastos',
    icon: Receipt,
    color: '#d46b08',
    background: '#fff7e6',
    roles: ACCESO.finanzas,
  },
  {
    title: 'Resumen',
    description: 'Revisa la utilidad del mes',
    path: '/finanzas/resumen',
    icon: PieChart,
    color: '#389e0d',
    background: '#f6ffed',
    roles: ACCESO.finanzas,
  },
];

const Inicio = () => {
  const navigate = useNavigate();
  const [resumen, setResumen] = useState(null);
  const [equipos, setEquipos] = useState([]);
  const [kits, setKits] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const usuario = obtenerUsuario();
  const veFinanzas = ACCESO.finanzas.includes(usuario?.rol);
  const veInventario = ACCESO.inventario.includes(usuario?.rol);

  const cargarInicio = useCallback(async () => {
    setCargando(true);
    setError(null);

    // Solo se pide al backend lo que este rol tiene permitido ver
    const pedidos = [];
    if (veFinanzas) {
      pedidos.push(obtenerResumen(dayjs().format('YYYY-MM')).then(setResumen));
    }
    if (veInventario) {
      pedidos.push(obtenerEquipos().then(setEquipos));
      pedidos.push(obtenerKits().then(setKits));
    }

    const resultados = await Promise.allSettled(pedidos);

    if (resultados.length > 0 && resultados.every((resultado) => resultado.status === 'rejected')) {
      setError('No se pudo conectar con el servidor.');
    }

    setCargando(false);
  }, [veFinanzas, veInventario]);

  useEffect(() => {
    cargarInicio();
  }, [cargarInicio]);

  const equiposDisponibles = equipos.filter((equipo) => equipo.estado === 'BUENO').length;
  const equiposEnReparacion = equipos.filter((equipo) => equipo.estado === 'EN_REPARACION').length;
  const utilidad = resumen?.utilidad ?? 0;
  const utilidadPositiva = utilidad >= 0;

  const textoFecha = dayjs().format('dddd D [de] MMMM');
  const fechaActual = textoFecha.charAt(0).toUpperCase() + textoFecha.slice(1);

  const accesosVisibles = accesosRapidos.filter((acceso) => acceso.roles.includes(usuario?.rol));

  const indicadores = [
    {
      titulo: 'Equipos registrados',
      valor: equipos.length,
      icono: Monitor,
      color: '#1677ff',
      fondo: '#e6f4ff',
    },
    {
      titulo: 'Kits armados',
      valor: kits.length,
      icono: Boxes,
      color: '#389e0d',
      fondo: '#f6ffed',
    },
    {
      titulo: 'Equipos disponibles',
      valor: equiposDisponibles,
      icono: TrendingUp,
      color: '#722ed1',
      fondo: '#f9f0ff',
    },
    {
      titulo: 'En reparación',
      valor: equiposEnReparacion,
      icono: WalletCards,
      color: '#d46b08',
      fondo: '#fff7e6',
    },
  ];

  return (
    <div className="p-2">
      <PageHeader
        title="Inicio"
        description="Así van las operaciones de hoy."
      />

      {error && (
        <Alert
          type="warning"
          showIcon
          title={error}
          description="Podrás volver a intentar al recargar la página."
          style={{ marginBottom: 16 }}
        />
      )}

      <Card
        variant="borderless"
        style={{
          marginBottom: 20,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #a15cc9 0%, #0f3b8c 100%)',
          borderRadius: 16,
        }}
      >
        <Row gutter={[24, 16]} align="middle">
          <Col xs={24} md={veFinanzas ? 15 : 24}>
            <Typography.Text style={{ color: 'rgba(255,255,255,.72)' }}>
              {fechaActual}
            </Typography.Text>
            <div style={{ color: 'white', fontSize: 30, fontWeight: 700, marginTop: 4 }}>
              ¡Bienvenido de vuelta!
            </div>
            <Typography.Text style={{ color: 'rgba(255,255,255,.78)', display: 'block', marginTop: 8 }}>
              ¡Todo el control de tus transmisiones, en un solo lugar!
            </Typography.Text>
          </Col>

          {veFinanzas && (
            <Col xs={24} md={9}>
              <div
                style={{
                  marginLeft: 'auto',
                  maxWidth: 360,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,.12)',
                  border: '1px solid rgba(255,255,255,.18)',
                  padding: 18,
                  color: 'white',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: 'rgba(255,255,255,.72)' }}>Utilidad de este mes</span>
                  {utilidadPositiva ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>
                  {cargando ? '—' : formatearPesos(utilidad)}
                </div>
              </div>
            </Col>
          )}
        </Row>
      </Card>

      {veInventario && (
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          {indicadores.map((indicador) => {
            const Icono = indicador.icono;

            return (
              <Col xs={24} sm={12} xl={6} key={indicador.titulo}>
                <Card variant="borderless" style={estiloTarjeta}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        color: indicador.color,
                        background: indicador.fondo,
                      }}
                    >
                      <Icono size={22} />
                    </div>
                    <div>
                      <Typography.Text type="secondary">{indicador.titulo}</Typography.Text>
                      <div style={{ fontSize: 24, fontWeight: 700 }}>
                        {cargando ? '—' : indicador.valor}
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={veFinanzas ? 15 : 24}>
          <Card title="Accesos rápidos" variant="borderless" style={estiloTarjeta}>
            {cargando ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <Row gutter={[12, 12]}>
                {accesosVisibles.map((acceso) => {
                  const Icono = acceso.icon;

                  return (
                    <Col xs={24} sm={8} key={acceso.path}>
                      <button
                        type="button"
                        onClick={() => navigate(acceso.path)}
                        style={{
                          width: '100%',
                          minHeight: 118,
                          border: '1px solid #f0f0f0',
                          borderRadius: 12,
                          background: 'white',
                          padding: 16,
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 9,
                            display: 'grid',
                            placeItems: 'center',
                            color: acceso.color,
                            background: acceso.background,
                            marginBottom: 12,
                          }}
                        >
                          <Icono size={20} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <strong>{acceso.title}</strong>
                          <ArrowRight size={16} color="#8c8c8c" />
                        </div>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {acceso.description}
                        </Typography.Text>
                      </button>
                    </Col>
                  );
                })}
              </Row>
            )}
          </Card>
        </Col>

        {veFinanzas && (
          <Col xs={24} xl={9}>
            <Card
              title="Resumen financiero"
              variant="borderless"
              style={estiloTarjeta}
              extra={
                <button
                  type="button"
                  onClick={() => navigate('/finanzas/resumen')}
                  style={{ border: 0, background: 'transparent', color: '#1677ff', cursor: 'pointer' }}
                >
                  Ver detalle
                </button>
              }
            >
              {cargando ? (
                <Skeleton active paragraph={{ rows: 3 }} />
              ) : resumen ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text type="secondary">Ingresos</Typography.Text>
                    <strong>{formatearPesos(resumen.ingresos.total)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text type="secondary">Costos y gastos</Typography.Text>
                    <strong>{formatearPesos(resumen.costos.total + resumen.gastosGenerales.total)}</strong>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #f0f0f0',
                      paddingTop: 12,
                    }}
                  >
                    <Typography.Text strong>Utilidad</Typography.Text>
                    <strong style={{ color: utilidadPositiva ? '#389e0d' : '#cf1322' }}>
                      {formatearPesos(utilidad)}
                    </strong>
                  </div>
                </div>
              ) : (
                <Typography.Text type="secondary">No hay datos financieros disponibles.</Typography.Text>
              )}
            </Card>
          </Col>
        )}
      </Row>
    </div>
  );
};

export default Inicio;