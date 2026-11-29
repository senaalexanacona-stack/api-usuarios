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
