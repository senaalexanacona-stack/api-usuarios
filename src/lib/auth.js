import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "1h";

// ---------- Contraseñas ----------

// Convierte "123456" en un hash irreversible: $2b$10$....
export async function encriptarPassword(password) {
  return bcrypt.hash(password, 10);
}

// Compara la contraseña escrita con el hash guardado en la BD
export async function compararPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// ---------- Tokens JWT ----------

// Crea un token firmado con los datos del usuario (¡nunca la contraseña!)
export function generarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Lee el encabezado  Authorization: Bearer <token>  y lo valida.
// Devuelve los datos del usuario o null si no hay token o no es válido.
export function obtenerUsuarioDelToken(request) {
  const authHeader = request.headers.get("authorization") ?? "";
  const [tipo, token] = authHeader.split(" ");

  if (tipo !== "Bearer" || !token) return null;

  try {
    return jwt.verify(token, JWT_SECRET); // { id, email, rol, iat, exp }
  } catch {
    return null; // token vencido, alterado o mal formado
  }
}

// Respuestas reutilizables
export function noAutorizado(mensaje = "Token no enviado o inválido") {
  return NextResponse.json({ ok: false, mensaje }, { status: 401 });
}

export function prohibido(mensaje = "No tienes permisos para esta acción") {
  return NextResponse.json({ ok: false, mensaje }, { status: 403 });
}