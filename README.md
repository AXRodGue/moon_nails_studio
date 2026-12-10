# 🌙 Moon Nails Studio — Plataforma Web & PWA de Gestión y Fidelización

**Moon Nails Studio** es una aplicación web progresiva (PWA) diseñada para gestionar la operación integral de citas en un estudio de manicure, pedicure y spa. Combina una experiencia de reservas personalizada para clientas con portales independientes para estilistas y administración, integrando un programa de fidelización basado en fases lunares, cálculo automático de comisiones de estilistas y bitácora de auditoría.

---

## ✨ Características Principales

### 💅 Portal de Clientas
* **Agendamiento Inteligente:** Selección de servicio, especialista, fecha y bloques disponibles en tiempo real, respetando horarios del estudio, descansos de estilistas y tiempos mínimos de anticipación.
* **Tarjeta de Fidelización Lunar (10 Lunas):** Seguimiento visual del progreso de visitas completadas para desbloquear el beneficio de **Luna Llena**.
* **Promociones Especiales:** Soporte para campañas de **Luna Llena**, **Luna Gemela** (visita acompañada) y **Mes de Cumpleaños**.
* **Historial y Calificaciones:** Consulta de citas pasadas y futuras, cancelación oportuna, notificaciones en tiempo real y calificación con estrellas por atención recibida.

### 🎨 Portal de Estilistas
* **Agenda Interactiva del Día:** Visualización clara entre bloques disponibles, citas reservadas y horas de descanso configurables.
* **Gestión en Estudio:** Agendamiento directo, reagendamiento de citas, cobro en caja con aplicación de promociones y sellado automático de fases lunares.
* **Historial y Ganancias:** Cálculo automático de ingresos facturados y ganancia neta según el porcentaje de comisión asignado.

### 🛡️ Panel de Administración y Auditoría
* **Control Financiero Global y por Estilista:** Resumen de ingresos cobrados, liquidación de comisiones a estilistas, ganancia neta del salón e historial filtrable por especialista.
* **Gestión de Equipo y Clientas:** Creación de perfiles con fotografía, ajuste de porcentajes de comisión y bloqueo o habilitación de usuarios con motivo obligatorio.
* **Catálogo y Configuración del Estudio:** Administración de servicios, duración y tarifas en COP, horarios de apertura/cierre, tolerancias de entrada/salida, porcentajes de promociones y enlaces dinámicos de redes sociales (Instagram, Facebook, TikTok y WhatsApp).
* **Bitácora de Auditoría (`AuditLog`):** Registro trazable de cambios críticos realizados en usuarios, tarifas y parámetros globales.

---

## 🛠️ Stack Tecnológico

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, PWA.
* **Backend:** NestJS, TypeScript, REST API (`/api/v1`).
* **Base de Datos & ORM:** PostgreSQL, Prisma ORM.
* **Infraestructura:** Docker & Docker Compose.

---

## 🚀 Instalación y Ejecución Local

### Requisitos previos
* [Docker](https://docker.com) y Docker Compose instalados.

### Pasos para levantar el proyecto

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com
   cd Moon_Nails_Studio
   ```

2. **Construir y levantar los contenedores:**
   ```bash
   docker compose up -d --build
   ```

3. **Sincronizar el esquema de base de datos con Prisma:**
   ```bash
   docker exec -i moon_nails_api npx prisma db push
   ```

4. **Acceder a la aplicación:**
   * **Frontend (Web / PWA):** `http://localhost:3000`
   * **Backend API:** `http://localhost:4000/api/v1`

---

## 📁 Estructura del Proyecto

```text
Moon_Nails_Studio/
├── backend/
│   ├── prisma/              # Esquema de base de datos (schema.prisma) y semillas
│   └── src/
│       ├── modules/
│       │   ├── auth/        # Registro, inicio de sesión, roles y gestión de usuarios
│       │   ├── appointments/# Reservas, cobros, servicios, configuración y auditoría
│       │   └── notifications/
│       └── prisma/          # Servicio de conexión Prisma
├── frontend/
│   ├── public/              # Recursos estáticos, manifiesto PWA e íconos
│   └── src/
│       ├── app/             # Vistas principales de Next.js
│       └── components/      # Portales (Admin, Estilista, Clienta), Tarjeta Lunar y Footer
└── docker-compose.yml       # Orquestación de servicios (Frontend, Backend, PostgreSQL)
```

---

## 📄 Licencia

Este proyecto fue desarrollado para la gestión operativa y digital de **Moon Nails Studio**. Todos los derechos reservados.
