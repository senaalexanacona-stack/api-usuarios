import jwt from "jsonwebtoken";

function secreto() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error("JWT_SECRET no está definido o tiene menos de 32 caracteres");
  }
  return s;
}

export function firmar(usuario) {
  return jwt.sign(
    { id: usuario.id, email: usuario.email },
    secreto(),
    { expiresIn: "2h", algorithm: "HS256" }
  );
}

export function usuarioDelToken(req) {
  const h = req.headers.get("authorization") || "";
  const [esquema, token] = h.split(" ");
  if (esquema !== "Bearer" || !token) return null;
  try {
    return jwt.verify(token, secreto(), { algorithms: ["HS256"] });
  } catch {
    return null;
  }
}