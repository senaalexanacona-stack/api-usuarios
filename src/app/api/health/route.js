import { NextResponse, connection } from "next/server";

// GET /api/health  →  comprueba que la API responde
export async function GET() {
  await connection(); // fuerza a que se ejecute en cada petición (no en el build)
  return NextResponse.json({
    ok: true,
    mensaje: "API de Next.js funcionando",
    fecha: new Date().toISOString(),
  });
}

// POST /api/health  →  devuelve lo que se le envía (para practicar)
export async function POST(request) {
  const body = await request.json();
  return NextResponse.json({ recibido: body }, { status: 201 });
}