import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { compararPassword, generarToken } from "@/lib/auth";

// POST /api/auth/login  →  valida credenciales y entrega un token
export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "email y password son obligatorios" },
        { status: 400 }
      );
    }

    // 1. Buscar el usuario por email
    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);
    const usuario = rows[0];

    // 2. Comparar contraseñas (mismo mensaje si falla el email o la clave)
    const passwordValida = usuario && (await compararPassword(password, usuario.password));
    if (!passwordValida) {
      return NextResponse.json(
        { ok: false, mensaje: "Credenciales incorrectas" },
        { status: 401 }
      );
    }

    // 3. Generar el token
    const token = generarToken(usuario);

    return NextResponse.json({
      ok: true,
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}