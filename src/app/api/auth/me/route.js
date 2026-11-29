import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado } from "@/lib/auth";

// GET /api/auth/me  →  datos del usuario dueño del token (RUTA PROTEGIDA)
export async function GET(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const [rows] = await pool.query(
    "SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?",
    [datosToken.id]
  );
  if (rows.length === 0) return noAutorizado("El usuario del token ya no existe");

  return NextResponse.json({ ok: true, usuario: rows[0] });
}