# Six Seven Transmisiones · Sistema de gestión

Sistema web para **Six Seven SpA**, una empresa de transmisiones en vivo. Reúne en un solo lugar el inventario de equipos técnicos y las finanzas de la empresa, y cada usuario ve solo lo que corresponde a su rol.

Proyecto del ramo Ingeniería de Software, Universidad del Bío-Bío (2026-2).

## Autores

- **Danae Acosta Franchi**: módulo de Finanzas (gastos con comprobante, resumen mensual y exportación a PDF), inicio de sesión y control de acceso por rol.
- **Alonso Valderrama Lopez**: módulo de Inventario (equipos, reparaciones, kits y mermas), página de inicio y gestión de usuarios.

## Qué hace

### Finanzas

- **Gastos operativos:** registrar, editar y eliminar gastos. Un gasto puede ser general (arriendo, servicios básicos, internet, software) o de una transmisión (transporte, alimentación, alojamiento, arriendo de equipos). Cada gasto puede llevar un comprobante en JPG, PNG o PDF de hasta 5 MB. El historial se filtra por descripción, tipo y fecha.
- **Resumen mensual:** estado de resultados del mes elegido.
  - Ingresos: lo que se cobra por cada transmisión más los auspicios monetarios.
  - Costos de las transmisiones: sus gastos y las remuneraciones del personal.
  - Gastos generales del mes y pérdidas de inventario (equipos inhabilitados y reparaciones cerradas).
  - Utilidad, margen y ganancia de cada transmisión.
  - Botón para exportar el resumen a PDF.

### Inventario

- **Equipos:** registrar, editar, filtrar y dar de baja cámaras, trípodes, micrófonos, paneles, cables y otros. Cada equipo pasa por los estados Bueno, En reparación o Inhabilitado; al cerrar una reparación se anota su costo.
- **Kits:** agrupar equipos en kits. Un kit debe tener al menos una cámara, un trípode, un micrófono, un panel de sonido, un cable y un panel switch.
- **Mermas:** reporte de los equipos inhabilitados y las reparaciones de un período, con la pérdida total.

### Acceso

- Inicio de sesión con correo y contraseña (token JWT).
- El administrador crea las cuentas de contadores y técnicos.
- Página de inicio con la información que corresponde a cada rol.

## Roles

| Rol | Qué puede usar |
|---|---|
| Administrador | Todo el sistema, incluida la gestión de usuarios |
| Contador | Finanzas: gastos y resumen mensual |
| Técnico | Inventario: equipos, kits y mermas |

El backend revisa el rol en cada ruta y el frontend muestra solo los menús permitidos.

Agenda, Personal y Auspicios aparecen en el menú del administrador como "En construcción" porque quedaron fuera del alcance del proyecto. Las transmisiones, los auspicios, los trabajadores y sus asignaciones existen como tablas porque Finanzas los necesita, pero no tienen pantallas: se cargan directamente en la base de datos (por ejemplo, con Prisma Studio).

## Tecnologías

| Parte | Herramientas |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, Ant Design 6, lucide-react, dayjs, jsPDF y jspdf-autotable |
| Backend | Node.js, Express 4, Prisma 5, Zod 4, multer, bcryptjs y jsonwebtoken |
| Base de datos | PostgreSQL |
| Producción | Servidor de la Facultad (FACE, UBB) con pm2 |

## Estructura del proyecto

```
├── client/                  Frontend (React + Vite)
│   └── src/
│       ├── components/      Modales y piezas de cada módulo
│       ├── pages/           Una página por ruta
│       ├── services/        Llamadas a la API
│       └── utils/           Sesión y permisos por rol
└── server/                  Backend (Express + Prisma)
    ├── prisma/
    │   ├── schema.prisma    Modelo de datos
    │   ├── migrations/      Historial de cambios de la base
    │   └── seed.js          Crea el usuario administrador
    └── src/
        ├── routes/          Rutas de la API
        ├── middlewares/     Token, roles, validación y subida de archivos
        ├── validations/     Esquemas de Zod
        ├── controllers/     Reciben la petición y responden
        ├── services/        Reglas del negocio y consultas a la base
        └── config/          Prisma Client y carpeta de comprobantes
```

Cada petición recorre las capas en este orden: ruta → middlewares → controller → service → Prisma → PostgreSQL.

## Cómo levantarlo en local

Necesitas Node.js 20 o superior, npm y PostgreSQL 14 o superior.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Dannafranchi/Six-Seven-Transmisiones-ISW-2026-2.git
cd Six-Seven-Transmisiones-ISW-2026-2
```

### 2. Crear la base de datos

```bash
sudo -u postgres psql
```

```sql
CREATE USER sixseven WITH PASSWORD 'tu_clave' CREATEDB;
CREATE DATABASE sixseven_dev OWNER sixseven;
\q
```

`CREATEDB` hace falta para `prisma migrate dev`, que crea una base temporal al generar migraciones.

### 3. Backend

```bash
cd server
npm ci
cp .env.example .env
```

Completa `server/.env` con tus datos:

```env
DATABASE_URL="postgresql://sixseven:tu_clave@localhost:5432/sixseven_dev?schema=public"
PORT=3000
JWT_SECRET=una_frase_larga_y_dificil_de_adivinar
ADMIN_EMAIL=admin@ejemplo.cl
ADMIN_PASSWORD=una_clave_segura
ADMIN_NOMBRE="Nombre Apellido"
ADMIN_RUT=11111111-1
```

Crea las tablas, el administrador y enciende la API:

```bash
npx prisma generate
npx prisma migrate deploy
node prisma/seed.js
npm run dev
```

La API queda en `http://localhost:3000/api`. Para comprobarla, abre `http://localhost:3000/api/health`.

### 4. Frontend

En otra terminal, desde la raíz del repositorio:

```bash
cd client
npm ci
echo "VITE_API_URL=/api" > .env
npm run dev
```

Abre `http://localhost:5173` e inicia sesión con el `ADMIN_EMAIL` y el `ADMIN_PASSWORD` del paso 3. En desarrollo, Vite redirige `/api` al backend del puerto 3000.

## Comandos útiles

| Carpeta | Comando | Qué hace |
|---|---|---|
| `server` | `npm run dev` | Enciende la API y la reinicia al guardar cambios |
| `server` | `npm start` | Enciende la API sin reinicio automático |
| `server` | `node prisma/seed.js` | Crea o actualiza el administrador del `.env` |
| `server` | `npx prisma studio` | Abre la base de datos en el navegador para verla y editarla |
| `client` | `npm run dev` | Enciende el frontend en modo desarrollo |
| `client` | `npm run build` | Compila el frontend en `client/dist` |
| `client` | `npm run preview` | Sirve la versión compilada |

## Cambios en la base de datos

El modelo de datos está en `server/prisma/schema.prisma` y cada cambio se guarda como una migración:

```bash
cd server
npx prisma migrate dev --name describe_el_cambio
```

El comando crea la migración en `prisma/migrations/`, la aplica a tu base local y actualiza Prisma Client. La migración se sube al repositorio junto con el cambio del schema. No uses `prisma db push`: cambia la base sin dejar migración y el servidor nunca recibiría ese cambio.

## API

Todas las rutas empiezan con `/api`. Las protegidas piden el encabezado `Authorization: Bearer <token>`, que entrega el login.

| Método | Ruta | Quién puede usarla |
|---|---|---|
| `GET` | `/api/health` | Cualquiera |
| `POST` | `/api/auth/login` | Cualquiera |
| `GET` `POST` | `/api/gastos` | Administrador y Contador |
| `PUT` `DELETE` | `/api/gastos/:id` | Administrador y Contador |
| `GET` | `/api/gastos/opciones` | Administrador y Contador |
| `GET` | `/api/resumen?mes=AAAA-MM` | Administrador y Contador |
| `GET` | `/api/comprobantes/:archivo` | Cualquiera |
| `GET` `POST` | `/api/equipos` | Administrador y Técnico |
| `PUT` `DELETE` | `/api/equipos/:id` | Administrador y Técnico |
| `PATCH` | `/api/equipos/:id/estado` | Administrador y Técnico |
| `POST` | `/api/equipos/:id/reparaciones` | Administrador y Técnico |
| `PUT` | `/api/equipos/:id/reparaciones/cerrar` | Administrador y Técnico |
| `GET` `POST` | `/api/kits` | Administrador y Técnico |
| `PUT` `DELETE` | `/api/kits/:id` | Administrador y Técnico |
| `GET` | `/api/mermas?desde=…&hasta=…` | Administrador y Técnico |
| `GET` `POST` | `/api/usuarios` | Administrador |

Los datos que llegan se validan con Zod. Si algo no cumple las reglas, la API responde `400` con `{ message, errores }`.

## Producción

El sistema corre en el servidor de la Facultad (FACE, UBB) con dos procesos de pm2: `backend` (Express) y `frontend` (`vite preview`). Para entrar se necesita la VPN de la universidad.

En el servidor, `server/.env` lleva la `DATABASE_URL` de la base asignada al grupo y `PORT=80`, y `client/.env` lleva la dirección pública del backend en `VITE_API_URL`.

Para publicar una nueva versión de `main`, desde la carpeta del repositorio en el servidor:

```bash
git pull
cd server
npm ci
npx prisma generate
npx prisma migrate deploy
pm2 restart backend
cd ../client
npm ci
npm run build
pm2 restart frontend
pm2 save
```

## Forma de trabajo

- `main` tiene la versión en producción y `dev` la versión de integración.
- Cada cambio se hace en su propia rama desde `dev` (`feature/…`, `fix/…`, `chore/…`, `docs/…`) y vuelve a `dev` por pull request. Cuando `dev` está estable, se pasa a `main`.
- Los mensajes de commit siguen Conventional Commits, por ejemplo `feat(gastos): editar un gasto desde la tabla` o `chore(db): agregar la migración inicial`.
