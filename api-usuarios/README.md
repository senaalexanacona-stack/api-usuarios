# API Usuarios

API con Next.js, MySQL y JWT.

## Requisitos
- Node.js 22+
- MySQL 8+

## Variables de entorno
Copia `.env.example` a `.env.local` y completa los valores.

## Ejecutar en local
```bash
npm install
npm run dev

Método Ruta Token
POST /api/auth/register No
POST /api/auth/login No
GET /api/usuarios/me Sí
GET /api/usuarios Sí
GET /api/health No