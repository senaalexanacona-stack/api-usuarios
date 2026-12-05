import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "El cuerpo debe ser un objeto JSON" }, { status: 400 });
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!nombre || !email || !password) {
    return Response.json({ error: "Nombre, email y contraseña son obligatorios" }, { status: 400 });
  }

  if (!(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/).test(email)) {
    return Response.json({ error: "El correo no tiene un formato válido" }, { status: 400 });
  }

  if (password.length < 8) {
    return Response.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
  }

  if (nombre.length > 100 || email.length > 150) {
    return Response.json({ error: "Nombre o correo demasiado largos" }, { status: 400 });
  }

  try {
    const pool = await db();
    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query(
      "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
      [nombre, email, hash]
    );

    return Response.json({ id: r.insertId, nombre, email }, { status: 201 });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "El correo ya existe" }, { status: 409 });
    }
    console.error("Error en registro:", e);
    return Response.json({ error: "Error del servidor" }, { status: 500 });
  }
}