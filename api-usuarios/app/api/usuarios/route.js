import { db } from "@/lib/db";
import { usuarioDelToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!usuarioDelToken(req))
    return Response.json({ error: "Token requerido o inválido" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 20, 1), 100);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  const pool = await db();
  const [f] = await pool.query(
    "SELECT id, nombre, email, creado FROM usuarios ORDER BY id DESC LIMIT ? OFFSET ?",
    [limit, offset]
  );
  return Response.json(f);
}