# Mesa de Ayuda – Vivero Las Dalias (Backend con Next.js)

API REST para la mesa de ayuda del Vivero Las Dalias. Los clientes registran
solicitudes (tickets) sobre plantas, pedidos, envíos o pagos, y el personal de
soporte (admin) las atiende, cambia su estado y las responde.


## Funcionalidades

- Registro de usuarios con contraseña encriptada
- Login con entrega de token JWT
- Validación de datos en registro y tickets
- CRUD de tickets: insertar, consultar, investigar (buscar y filtrar), modificar y eliminar
- Permisos: cada usuario gestiona solo sus tickets; el admin gestiona todos y es el único que cambia el estado o responde

## codigo mysql
CREATE DATABASE IF NOT EXISTS mesa_ayuda_dalias;
USE mesa_ayuda_dalias;

CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  rol        ENUM('usuario', 'admin') NOT NULL DEFAULT 'usuario',
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS tickets (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  titulo         VARCHAR(150) NOT NULL,
  descripcion    TEXT NOT NULL,
  categoria      ENUM('plantas', 'pedidos', 'envios', 'pagos', 'otro') NOT NULL DEFAULT 'otro',
  prioridad      ENUM('baja', 'media', 'alta') NOT NULL DEFAULT 'media',
  estado         ENUM('abierto', 'en_proceso', 'resuelto', 'cerrado') NOT NULL DEFAULT 'abierto',
  respuesta      TEXT NULL,
  creado_por     INT NULL,
  creado_en      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tickets_usuario FOREIGN KEY (creado_por)
    REFERENCES usuarios(id) ON DELETE SET NULL
) DEFAULT CHARSET = utf8mb4;

## 1. Base de datos

Encender MySQL (XAMPP) y ejecutar en phpMyAdmin (pestaña SQL) el archivo `sql/schema.sql`.
Crea la base `mesa_ayuda_dalias` con las tablas `usuarios` y `tickets`.



## 2. Instalar y ejecutar

```bash
npm install
npm run dev
```

La API queda disponible en http://localhost:3000


## 3. Pruebas con curl (Git Bash)

```bash
# Registro
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d @body.json

# Registro con email inválido (400)
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"nombre":"X","email":"malo","password":"123"}'

# Login: copiar el token de la respuesta y reemplazar TU_TOKEN
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"ana@correo.com","password":"123456"}'

# Insertar
curl -X POST http://localhost:3000/api/tickets -H "Authorization: Bearer TU_TOKEN" -H "Content-Type: application/json" -d @ticket.json

# Consultar todos
curl http://localhost:3000/api/tickets -H "Authorization: Bearer TU_TOKEN"

# Consultar uno
curl http://localhost:3000/api/tickets/1 -H "Authorization: Bearer TU_TOKEN"

# Investigar (buscar y filtrar)
curl "http://localhost:3000/api/tickets?buscar=orquidea" -H "Authorization: Bearer TU_TOKEN"
curl "http://localhost:3000/api/tickets?estado=abierto&prioridad=alta" -H "Authorization: Bearer TU_TOKEN"

# Modificar
curl -X PUT http://localhost:3000/api/tickets/1 -H "Authorization: Bearer TU_TOKEN" -H "Content-Type: application/json" -d '{"prioridad":"media"}'

# Eliminar
curl -X DELETE http://localhost:3000/api/tickets/1 -H "Authorization: Bearer TU_TOKEN"

# Sin token (401)
curl http://localhost:3000/api/tickets

# Datos inválidos (400)
curl -X POST http://localhost:3000/api/tickets -H "Authorization: Bearer TU_TOKEN" -H "Content-Type: application/json" -d '{"titulo":"Hola","descripcion":"corto"}'
```

### Usuario administrador (soporte)

Registrar un usuario de soporte y asignarle el rol en phpMyAdmin:

```sql
UPDATE mesa_ayuda_dalias.usuarios SET rol = 'admin' WHERE email = 'soporte@lasdalias.com';
```

Después de cambiar el rol se hace login de nuevo. Con ese token el admin ve todos los tickets y puede responderlos:

```bash
curl -X PUT http://localhost:3000/api/tickets/1 -H "Authorization: Bearer TOKEN_ADMIN" -H "Content-Type: application/json" -d '{"estado":"resuelto","respuesta":"Se enviará una planta de reemplazo."}'
```

