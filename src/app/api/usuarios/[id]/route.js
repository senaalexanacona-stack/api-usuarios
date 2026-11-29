import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado, prohibido } from "@/lib/auth";

// Solo el propio usuario o un admin pueden ver/editar/eliminar
function puedeGestionar(datosToken, id) {
  return datosToken.rol === "admin" || datosToken.id === Number(id);
}

// GET /api/usuarios/:id
export async function GET(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params; // en Next 15+ params es una promesa
  const [rows] = await pool.query(
    "SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?",
    [id]
  );
  if (rows.length === 0) {
    return NextResponse.json({ ok: false, mensaje: "Usuario no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, usuario: rows[0] });
}

// PUT /api/usuarios/:id  →  actualiza el nombre
export async function PUT(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params;
  if (!puedeGestionar(datosToken, id)) return prohibido();

  const { nombre } = await request.json();
  if (!nombre) {
    return NextResponse.json({ ok: false, mensaje: "nombre es obligatorio" }, { status: 400 });
  }

  const [resultado] = await pool.query("UPDATE usuarios SET nombre = ? WHERE id = ?", [nombre, id]);
  if (resultado.affectedRows === 0) {
    return NextResponse.json({ ok: false, mensaje: "Usuario no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, mensaje: "Usuario actualizado" });
}

// DELETE /api/usuarios/:id
export async function DELETE(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params;
  if (!puedeGestionar(datosToken, id)) return prohibido();

  const [resultado] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
  if (resultado.affectedRows === 0) {
    return NextResponse.json({ ok: false, mensaje: "Usuario no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, mensaje: "Usuario eliminado" });
}