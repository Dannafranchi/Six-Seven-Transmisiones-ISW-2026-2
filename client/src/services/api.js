import { obtenerToken, cerrarSesion } from '../utils/sesion';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export function apiUrl(path = '') {
    if (!API_URL) {
        throw new Error(
            'VITE_API_URL no esta definida. Verifica tu archivo client/.env o client/.env.production'
        );  
    }
    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiFetch(path, options = {}) {
    const { headers = { 'Content-Type': 'application/json' }, ...resto } = options;
    const token = obtenerToken();

    const res = await fetch(apiUrl(path), {
        ...resto,
        headers: token ? { ...headers, Authorization: `Bearer ${token}` } : headers,
    });

    if (res.status === 401 && token) {
        cerrarSesion();
        window.location.assign('/login');
    }

    if (!res.ok) {
        const respuesta = await res.json();
        throw new Error(
            respuesta.message || respuesta.error || `Error en la solicitud a ${path}: ${res.status} ${res.statusText}`
        );
    }
    return res.status === 204 ? null : res.json();
}