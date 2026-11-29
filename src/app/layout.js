export const metadata = {
  title: "Mesa de Ayuda - Vivero Las Dalias",
  description: "Backend de la mesa de ayuda del Vivero Las Dalias con autenticación JWT",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
