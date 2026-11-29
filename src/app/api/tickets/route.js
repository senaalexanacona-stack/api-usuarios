import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado } from "@/lib/auth";
import { validarTicket } from "@/lib/validaciones";

// GET /api/tickets  →  lista tickets (RUTA PROTEGIDA)
//   El admin ve todos; el usuario ve solo los suyos.
//   Filtros opcionales: ?buscar=texto  ?estado=abierto  ?prioridad=alta  ?categoria=plantas
export async function GET(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { searchParams } = new URL(request.url);
    const buscar = searchParams.get("buscar")?.trim();

    let sql = "SELECT * FROM tickets WHERE 1 = 1";
    const valores = [];

    if (datosToken.rol !== "admin") {
      sql += " AND creado_por = ?";
      valores.push(datosToken.id);
    }
    if (buscar) {
      sql += " AND (titulo LIKE ? OR descripcion LIKE ?)";
      valores.push(`%${buscar}%`, `%${buscar}%`);
    }
    for (const campo of ["estado", "prioridad", "categoria"]) {
      const valor = searchParams.get(campo)?.trim();
      if (valor) {
        sql += ` AND ${campo} = ?`;
        valores.push(valor);
      }
    }
    sql += " ORDER BY id DESC";

    const [rows] = await pool.query(sql, valores);
    return NextResponse.json({ ok: true, total: rows.length, tickets: rows });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}

// POST /api/tickets  →  registra una solicitud de ayuda (RUTA PROTEGIDA)
export async function POST(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ ok: false, mensaje: "Envía un cuerpo JSON válido" }, { status: 400 });
    }

    const { errores, datos } = validarTicket(body);
    if (errores.length > 0) {
      return NextResponse.json({ ok: false, mensaje: "Datos inválidos", errores }, { status: 400 });
    }

    const [resultado] = await pool.query(
      `INSERT INTO tickets (titulo, descripcion, categoria, prioridad, creado_por)
       VALUES (?, ?, ?, ?, ?)`,
      [datos.titulo, datos.descripcion, datos.categoria ?? "otro", datos.prioridad ?? "media", datosToken.id]
    );

    const [rows] = await pool.query("SELECT * FROM tickets WHERE id = ?", [resultado.insertId]);
    return NextResponse.json(
      { ok: true, mensaje: "Ticket creado correctamente", ticket: rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}
