import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/ui/Layout';
import PermitirRoles from './components/ui/PermitirRoles';
import { ACCESO } from './utils/permisos';
import { 
  Agenda, ControlPagos, GastosOperativos, Equipos, Inicio, 
  Kits, Login, Marcas, Mermas, Resumen, TrabajadoresCargos, Usuarios 
} from './pages';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>

          <Route index element={<Navigate to="/inicio" replace />} />
          
          <Route path="inicio" element={<Inicio />} />

          <Route element={<PermitirRoles roles={ACCESO.soloAdministrador} />}>
            <Route path="agenda" element={<Agenda />} />
            <Route path="personal/trabajadores-cargos" element={<TrabajadoresCargos />} />
            <Route path="personal/control-pagos" element={<ControlPagos />} />
            <Route path="auspicios/marcas" element={<Marcas />} />
            <Route path="usuarios" element={<Usuarios />} />
          </Route>

          <Route element={<PermitirRoles roles={ACCESO.inventario} />}>
            <Route path="inventario/equipos" element={<Equipos />} />
            <Route path="inventario/kits" element={<Kits />} />
            <Route path="inventario/mermas" element={<Mermas />} />
          </Route>

          <Route element={<PermitirRoles roles={ACCESO.finanzas} />}>
            <Route path="finanzas/gastos" element={<GastosOperativos />} />
            <Route path="finanzas/resumen" element={<Resumen />} />
          </Route>

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;