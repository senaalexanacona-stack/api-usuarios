export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 40 }}>
      <h1>Mesa de Ayuda – Vivero Las Dalias</h1>
      <p>Backend funcionando. Endpoints disponibles:</p>
      <ul>
        <li>GET /api/health</li>
        <li>POST /api/auth/register</li>
        <li>POST /api/auth/login</li>
        <li>GET /api/auth/me (requiere token)</li>
        <li>GET /api/usuarios (requiere token)</li>
        <li>GET /api/tickets?buscar=texto&amp;estado=abierto (requiere token)</li>
        <li>POST /api/tickets (requiere token)</li>
        <li>GET / PUT / DELETE /api/tickets/:id (requiere token)</li>
      </ul>
    </main>
  );
}
