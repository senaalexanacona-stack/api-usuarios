import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { firmar } from "@/lib/auth";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return Response.json({ error: "El cuerpo debe ser un objeto JSON" }, { status: 400 });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password)
    return Response.json({ error: "Email y contraseña son obligatorios" }, { status: 400 });

  try {
    const pool = await db();
    const [filas] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);
    const u = filas[0];
    if (!u || !(await bcrypt.compare(password, u.password)))
      return Response.json({ error: "Credenciales inválidas" }, { status: 401 });
    return Response.json({
      token: firmar(u),
      usuario: { id: u.id, nombre: u.nombre, email: u.email }
    });
  } catch (e) {
    console.error("Error en login:", e);
    return Response.json({ error: "Error del servidor" }, { status: 500 });
  }
}