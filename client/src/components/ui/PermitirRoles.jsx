import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { obtenerUsuario } from '../../utils/sesion';

const PermitirRoles = ({ roles }) => {
  const usuario = obtenerUsuario();

  if (!roles.includes(usuario?.rol)) {
    return <Navigate to="/inicio" replace />;
  }

  return <Outlet />;
};

export default PermitirRoles;