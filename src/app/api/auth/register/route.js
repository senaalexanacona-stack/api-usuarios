import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { encriptarPassword } from "@/lib/auth";
import { emailValido } from "@/lib/validaciones";

// POST /api/auth/register  →  crea un usuario nuevo
export async function POST(request) {
  try {
    const { nombre, email, password } = await request.json();

    // 1. Validar datos obligatorios
    if (!nombre || !email || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "nombre, email y password son obligatorios" },
        { status: 400 }
      );
    }
    if (!emailValido(email)) {
      return NextResponse.json(
        { ok: false, mensaje: "El email no tiene un formato válido" },
        { status: 400 }
      );
    }
    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { ok: false, mensaje: "La contraseña debe tener mínimo 6 caracteres" },
        { status: 400 }
      );
    }

    // 2. Verificar que el email no exista
    const [existe] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);
    if (existe.length > 0) {
      return NextResponse.json(
        { ok: false, mensaje: "El email ya está registrado" },
        { status: 409 }
      );
    }

    // 3. Encriptar la contraseña y guardar
    const hash = await encriptarPassword(password);
    const [resultado] = await pool.query(
      "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
      [nombre, email, hash]
    );

    // 4. Responder SIN la contraseña
    return NextResponse.json(
      {
        ok: true,
        mensaje: "Usuario registrado correctamente",
        usuario: { id: resultado.insertId, nombre, email, rol: "usuario" },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}