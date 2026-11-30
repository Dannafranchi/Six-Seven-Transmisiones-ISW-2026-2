import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Menu } from 'antd';
import { 
  CircleDollarSign, PieChart,
  Calendar, Package, Handshake, Users, 
  Home, Monitor, Trash2, Tag, UserCheck, CreditCard, Receipt, Boxes, LogOut, UserCog
} from 'lucide-react';
import { obtenerUsuario, cerrarSesion } from '../../utils/sesion';
import { ACCESO } from '../../utils/permisos';

const nombresRol = { ADMINISTRADOR: 'Administrador', CONTADOR: 'Contador', TECNICO: 'Técnico' };

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const usuario = obtenerUsuario();

  const menuItems = [
    {
      key: '/inicio', 
      label: 'Inicio',
      icon: <Home size={18} />,
    },
    {
      key: '/agenda',
      label: 'Agenda',
      icon: <Calendar size={18} />,
      roles: ACCESO.soloAdministrador,
    },
    {
      key: 'grp-inventario',
      label: 'Inventario',
      icon: <Package size={18} />,
      roles: ACCESO.inventario,
      children: [
        { key: '/inventario/equipos', label: 'Equipos', icon: <Monitor size={16} /> },
        { key: '/inventario/kits', label: 'Kits', icon: <Boxes size={16} /> },
        { key: '/inventario/mermas', label: 'Mermas', icon: <Trash2 size={16} /> }
      ],
    },
    {
      key: 'grp-personal',
      label: 'Personal',
      icon: <Users size={18} />,
      roles: ACCESO.soloAdministrador,
      children: [
        { key: '/personal/trabajadores-cargos', label: 'Trabajadores y Cargos', icon: <UserCheck size={16} /> },
        { key: '/personal/control-pagos', label: 'Control de Pagos', icon: <CreditCard size={16} /> },
      ],
    },
    {
      key: 'grp-auspicios',
      label: 'Auspicios',
      icon: <Handshake size={18} />,
      roles: ACCESO.soloAdministrador,
      children: [
        { key: '/auspicios/marcas', label: 'Marcas', icon: <Tag size={16} /> },
      ],
    },
    {
      key: 'grp-finanzas',
      label: 'Finanzas',
      icon: <CircleDollarSign size={18} />,
      roles: ACCESO.finanzas,
      children: [
        { key: '/finanzas/gastos', label: 'Gastos Operativos', icon: <Receipt size={16} /> },
        { key: '/finanzas/resumen', label: 'Resumen Mensual', icon: <PieChart size={16} /> },
      ],
    },
    {
      key: '/usuarios',
      label: 'Usuarios',
      icon: <UserCog size={18} />,
      roles: ACCESO.soloAdministrador,
    },
  ];

  const menuVisible = menuItems
    .filter((item) => !item.roles || item.roles.includes(usuario?.rol))
    .map(({ roles, ...item }) => item);

  const allGroupKeys = menuVisible.map(item => item.key);

  const handleMenuClick = (e) => {
    navigate(e.key);
  };

  const salir = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ width: '256px', minWidth: '256px' }} className="h-screen bg-[#f4f6f8] border-r border-gray-200 flex flex-col">
    <div className="p-5">
        <div 
          style={{ 
            fontFamily: 'system-ui, sans-serif', 
            fontSize: '25px'
          }} 
          className="font-bold text-black tracking-tight"
        >
          SixSeven
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]} 
          openKeys={allGroupKeys} 
          items={menuVisible}
          onClick={handleMenuClick}
          expandIcon={<span />} 
          style={{ borderRight: 'none', background: 'transparent' }} 
        />
      </div>

      <div style={{ padding: 16, borderTop: '1px solid #e5e7eb' }}>
        <div style={{ fontWeight: 600 }}>{usuario?.name}</div>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>{nombresRol[usuario?.rol]}</div>
        <Button block icon={<LogOut size={16} />} onClick={salir}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;