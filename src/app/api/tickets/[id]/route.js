import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado, prohibido } from "@/lib/auth";
import { validarTicket } from "@/lib/validaciones";

function noEncontrado() {
  return NextResponse.json({ ok: false, mensaje: "Ticket no encontrado" }, { status: 404 });
}

// Busca el ticket y comprueba que el usuario pueda gestionarlo
// (el admin gestiona todos; el usuario solo los que creó).
async function obtenerTicket(id, datosToken) {
  if (!/^\d+$/.test(id)) return { respuesta: noEncontrado() };
  const [rows] = await pool.query("SELECT * FROM tickets WHERE id = ?", [id]);
  if (rows.length === 0) return { respuesta: noEncontrado() };
  const ticket = rows[0];
  if (datosToken.rol !== "admin" && ticket.creado_por !== datosToken.id) {
    return { respuesta: prohibido("No tienes permisos sobre este ticket") };
  }
  return { ticket };
}

// GET /api/tickets/:id  →  consulta un ticket (RUTA PROTEGIDA)
export async function GET(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { id } = await params;
    const { ticket, respuesta } = await obtenerTicket(id, datosToken);
    if (respuesta) return respuesta;
    return NextResponse.json({ ok: true, ticket });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}

// PUT /api/tickets/:id  →  modifica uno o varios campos (RUTA PROTEGIDA)
//   estado y respuesta solo los puede cambiar un admin.
export async function PUT(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { id } = await params;
    const { respuesta } = await obtenerTicket(id, datosToken);
    if (respuesta) return respuesta;

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ ok: false, mensaje: "Envía un cuerpo JSON válido" }, { status: 400 });
    }

    const { errores, datos } = validarTicket(body, true);
    if (errores.length > 0) {
      return NextResponse.json({ ok: false, mensaje: "Datos inválidos", errores }, { status: 400 });
    }
    if ((datos.estado !== undefined || datos.respuesta !== undefined) && datosToken.rol !== "admin") {
      return NextResponse.json(
        { ok: false, mensaje: "Solo un admin puede cambiar el estado o responder el ticket" },
        { status: 403 }
      );
    }

    const campos = Object.keys(datos);
    if (campos.length === 0) {
      return NextResponse.json(
        { ok: false, mensaje: "Envía al menos un campo: titulo, descripcion, categoria, prioridad, estado o respuesta" },
        { status: 400 }
      );
    }

    const sets = campos.map((campo) => `${campo} = ?`).join(", ");
    await pool.query(`UPDATE tickets SET ${sets} WHERE id = ?`, [...campos.map((c) => datos[c]), id]);

    const [rows] = await pool.query("SELECT * FROM tickets WHERE id = ?", [id]);
    return NextResponse.json({ ok: true, mensaje: "Ticket actualizado", ticket: rows[0] });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}

// DELETE /api/tickets/:id  →  elimina un ticket (RUTA PROTEGIDA)
export async function DELETE(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { id } = await params;
    const { respuesta } = await obtenerTicket(id, datosToken);
    if (respuesta) return respuesta;

    await pool.query("DELETE FROM tickets WHERE id = ?", [id]);
    return NextResponse.json({ ok: true, mensaje: "Ticket eliminado" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, mensaje: "Error en el servidor" }, { status: 500 });
  }
}
