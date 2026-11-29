import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado } from "@/lib/auth";

// GET /api/usuarios  →  lista todos los usuarios (RUTA PROTEGIDA)
export async function GET(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const [rows] = await pool.query(
    "SELECT id, nombre, email, rol, creado_en FROM usuarios ORDER BY id"
  );
  return NextResponse.json({ ok: true, total: rows.length, usuarios: rows });
}