import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { obtenerUsuario } from '../../utils/sesion';

const Layout = () => {

  if (!obtenerUsuario()) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      
      <Sidebar />
      
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', backgroundColor: '#f9fafb' }}>
        <Outlet />
      </div>

    </div>
  );
};

export default Layout;