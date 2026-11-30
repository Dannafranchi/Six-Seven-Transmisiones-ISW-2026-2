-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('ADMINISTRADOR', 'CONTADOR', 'TECNICO');

-- CreateEnum
CREATE TYPE "EstadoEquipo" AS ENUM ('BUENO', 'EN_REPARACION', 'INHABILITADO');

-- CreateEnum
CREATE TYPE "TipoEquipo" AS ENUM ('CAMARA', 'TRIPODE', 'MICROFONO', 'PANEL_SONIDO', 'CABLE', 'PANEL_SWITCH', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoGasto" AS ENUM ('GENERAL_ARRIENDO', 'GENERAL_SERVICIOS_BASICOS', 'GENERAL_INTERNET', 'GENERAL_SOFTWARE_SUSCRIPCIONES', 'GENERAL_OTRO', 'TRANSMISION_TRANSPORTE', 'TRANSMISION_ALIMENTACION', 'TRANSMISION_ALOJAMIENTO', 'TRANSMISION_ARRIENDO_EQUIPOS', 'TRANSMISION_OTRO');

-- CreateEnum
CREATE TYPE "TipoAuspicio" AS ENUM ('MONETARIO', 'CANJE');

-- CreateEnum
CREATE TYPE "TipoCargo" AS ENUM ('CAMAROGRAFO', 'SONIDISTA', 'DIRECTOR', 'PRODUCTOR', 'OTRO');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rut" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" "RolUsuario" NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipo" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "anio" INTEGER,
    "precioCompra" DECIMAL(12,0) NOT NULL,
    "tipo" "TipoEquipo" NOT NULL,
    "descripcion" TEXT,
    "estado" "EstadoEquipo" NOT NULL DEFAULT 'BUENO',
    "archivadoAt" TIMESTAMP(3),
    "kitId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kit" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReparacionEquipo" (
    "id" TEXT NOT NULL,
    "equipoId" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "costo" DECIMAL(12,0),
    "descripcion" TEXT,

    CONSTRAINT "ReparacionEquipo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InhabilitacionEquipo" (
    "id" TEXT NOT NULL,
    "equipoId" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "precioCompra" DECIMAL(12,0) NOT NULL,
    "costoReparaciones" DECIMAL(16,0) NOT NULL,
    "montoPerdida" DECIMAL(16,0) NOT NULL,

    CONSTRAINT "InhabilitacionEquipo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transmision" (
    "id" TEXT NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "fecha" DATE NOT NULL,
    "valor" DECIMAL(12,0) NOT NULL,
    "kitId" TEXT NOT NULL,

    CONSTRAINT "Transmision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Gasto" (
    "id" TEXT NOT NULL,
    "descripcion" VARCHAR(255) NOT NULL,
    "valor" DECIMAL(12,0) NOT NULL,
    "fecha" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "comprobante" VARCHAR(255),
    "tipo" "TipoGasto" NOT NULL,
    "transmisionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Gasto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Auspicio" (
    "id" TEXT NOT NULL,
    "marca" VARCHAR(150) NOT NULL,
    "tipo" "TipoAuspicio" NOT NULL,
    "valor" DECIMAL(12,0) NOT NULL,
    "transmisionId" TEXT NOT NULL,

    CONSTRAINT "Auspicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trabajador" (
    "id" TEXT NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,

    CONSTRAINT "Trabajador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asignacion" (
    "id" TEXT NOT NULL,
    "cargo" "TipoCargo" NOT NULL,
    "pago" DECIMAL(12,0) NOT NULL,
    "trabajadorId" TEXT NOT NULL,
    "transmisionId" TEXT NOT NULL,

    CONSTRAINT "Asignacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_rut_key" ON "User"("rut");

-- CreateIndex
CREATE UNIQUE INDEX "Equipo_codigo_key" ON "Equipo"("codigo");

-- CreateIndex
CREATE INDEX "Equipo_nombre_idx" ON "Equipo"("nombre");

-- CreateIndex
CREATE INDEX "Equipo_tipo_idx" ON "Equipo"("tipo");

-- CreateIndex
CREATE INDEX "Equipo_kitId_idx" ON "Equipo"("kitId");

-- CreateIndex
CREATE INDEX "Equipo_estado_idx" ON "Equipo"("estado");

-- CreateIndex
CREATE INDEX "ReparacionEquipo_equipoId_fechaInicio_idx" ON "ReparacionEquipo"("equipoId", "fechaInicio");

-- CreateIndex
CREATE INDEX "InhabilitacionEquipo_equipoId_fecha_idx" ON "InhabilitacionEquipo"("equipoId", "fecha");

-- CreateIndex
CREATE INDEX "InhabilitacionEquipo_fecha_idx" ON "InhabilitacionEquipo"("fecha");

-- CreateIndex
CREATE INDEX "Transmision_fecha_idx" ON "Transmision"("fecha");

-- CreateIndex
CREATE INDEX "Transmision_kitId_idx" ON "Transmision"("kitId");

-- CreateIndex
CREATE INDEX "Gasto_fecha_idx" ON "Gasto"("fecha");

-- CreateIndex
CREATE INDEX "Gasto_transmisionId_idx" ON "Gasto"("transmisionId");

-- CreateIndex
CREATE INDEX "Auspicio_transmisionId_idx" ON "Auspicio"("transmisionId");

-- CreateIndex
CREATE INDEX "Asignacion_transmisionId_idx" ON "Asignacion"("transmisionId");

-- CreateIndex
CREATE UNIQUE INDEX "Asignacion_trabajadorId_transmisionId_cargo_key" ON "Asignacion"("trabajadorId", "transmisionId", "cargo");

-- AddForeignKey
ALTER TABLE "Equipo" ADD CONSTRAINT "Equipo_kitId_fkey" FOREIGN KEY ("kitId") REFERENCES "Kit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReparacionEquipo" ADD CONSTRAINT "ReparacionEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InhabilitacionEquipo" ADD CONSTRAINT "InhabilitacionEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transmision" ADD CONSTRAINT "Transmision_kitId_fkey" FOREIGN KEY ("kitId") REFERENCES "Kit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gasto" ADD CONSTRAINT "Gasto_transmisionId_fkey" FOREIGN KEY ("transmisionId") REFERENCES "Transmision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Auspicio" ADD CONSTRAINT "Auspicio_transmisionId_fkey" FOREIGN KEY ("transmisionId") REFERENCES "Transmision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asignacion" ADD CONSTRAINT "Asignacion_trabajadorId_fkey" FOREIGN KEY ("trabajadorId") REFERENCES "Trabajador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asignacion" ADD CONSTRAINT "Asignacion_transmisionId_fkey" FOREIGN KEY ("transmisionId") REFERENCES "Transmision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

