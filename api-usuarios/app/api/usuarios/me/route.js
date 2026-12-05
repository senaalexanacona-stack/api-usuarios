import { db } from "@/lib/db";
import { usuarioDelToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const t = usuarioDelToken(req);
  if (!t) return Response.json({ error: "Token requerido o inválido" }, { status: 401 });

  const pool = await db();
  const [f] = await pool.query(
    "SELECT id, nombre, email, creado FROM usuarios WHERE id = ?",
    [t.id]
  );
  if (!f[0]) return Response.json({ error: "Usuario no encontrado" }, { status: 404 });
  return Response.json(f[0]);
}