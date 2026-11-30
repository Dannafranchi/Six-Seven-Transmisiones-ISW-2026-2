import { apiFetch } from './api';

export function obtenerUsuarios() {
  return apiFetch('/usuarios');
}

export function crearUsuario(datos) {
  return apiFetch('/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}