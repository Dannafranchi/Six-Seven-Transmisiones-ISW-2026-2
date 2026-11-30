import React, { useEffect, useState } from 'react';
import { Button, Table, Tag, Typography } from 'antd';
import PageHeader from '../components/ui/PageHeader';
import UsuarioModal from '../components/usuarios/UsuarioModal';
import { obtenerUsuarios } from '../services/usuarios.api';

const etiquetasRol = {
  ADMINISTRADOR: 'Administrador',
  CONTADOR: 'Contador',
  TECNICO: 'Técnico',
};

const coloresRol = {
  ADMINISTRADOR: 'purple',
  CONTADOR: 'blue',
  TECNICO: 'green',
};

const opcionesRol = Object.entries(etiquetasRol)
  .filter(([value]) => value !== 'ADMINISTRADOR')
  .map(([value, label]) => ({ value, label }));

const columnas = [
  { title: 'Nombre', dataIndex: 'name', key: 'name' },
  { title: 'Correo', dataIndex: 'email', key: 'email' },
  { title: 'RUT', dataIndex: 'rut', key: 'rut', width: 150 },
  {
    title: 'Rol',
    dataIndex: 'rol',
    key: 'rol',
    width: 160,
    render: (rol) => <Tag color={coloresRol[rol]}>{etiquetasRol[rol] ?? rol}</Tag>,
  },
];

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  const cargarUsuarios = () => {
    setCargando(true);
    setError(null);

    return obtenerUsuarios()
      .then(setUsuarios)
      .catch((errorCarga) => {
        setError(errorCarga.message || 'No se pudieron cargar los usuarios.');
      })
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  return (
    <div className="p-2">
      <PageHeader
        title="Usuarios"
        description="Crea las cuentas del equipo y asígnales un rol."
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <Button type="primary" onClick={() => setModalAbierto(true)}>
          Nuevo usuario
        </Button>
      </div>

      {error && <Typography.Text type="danger">{error}</Typography.Text>}

      <Table
        rowKey="id"
        columns={columnas}
        dataSource={usuarios}
        loading={cargando}
        pagination={{ pageSize: 8 }}
        locale={{ emptyText: 'Aún no hay usuarios creados' }}
      />

      <UsuarioModal
        abierto={modalAbierto}
        opcionesRol={opcionesRol}
        onCerrar={() => setModalAbierto(false)}
        onGuardado={cargarUsuarios}
      />
    </div>
  );
};

export default Usuarios;