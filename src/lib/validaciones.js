const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CATEGORIAS = ["plantas", "pedidos", "envios", "pagos", "otro"];
export const PRIORIDADES = ["baja", "media", "alta"];
export const ESTADOS = ["abierto", "en_proceso", "resuelto", "cerrado"];

export function emailValido(email) {
  return typeof email === "string" && EMAIL_REGEX.test(email);
}

function textoValido(valor, min, max) {
  return typeof valor === "string" && valor.trim().length >= min && valor.trim().length <= max;
}

// Valida los datos de un ticket.
// parcial = true  → solo valida los campos enviados (PUT)
// parcial = false → titulo y descripcion son obligatorios (POST)
// Devuelve { errores: [...], datos: {...} } con los valores ya limpios.
export function validarTicket(body, parcial = false) {
  const errores = [];
  const datos = {};

  if (!body || typeof body !== "object") {
    return { errores: ["El cuerpo de la petición debe ser un JSON"], datos };
  }

  const { titulo, descripcion, categoria, prioridad, estado, respuesta } = body;

  if (titulo !== undefined || !parcial) {
    if (!textoValido(titulo, 5, 150)) errores.push("titulo es obligatorio (entre 5 y 150 caracteres)");
    else datos.titulo = titulo.trim();
  }

  if (descripcion !== undefined || !parcial) {
    if (!textoValido(descripcion, 10, 2000)) errores.push("descripcion es obligatoria (entre 10 y 2000 caracteres)");
    else datos.descripcion = descripcion.trim();
  }

  if (categoria !== undefined) {
    if (!CATEGORIAS.includes(categoria)) errores.push(`categoria debe ser: ${CATEGORIAS.join(", ")}`);
    else datos.categoria = categoria;
  }

  if (prioridad !== undefined) {
    if (!PRIORIDADES.includes(prioridad)) errores.push(`prioridad debe ser: ${PRIORIDADES.join(", ")}`);
    else datos.prioridad = prioridad;
  }

  // estado y respuesta solo se aceptan al modificar (los gestiona la mesa de ayuda)
  if (estado !== undefined) {
    if (!parcial) errores.push("estado no se envía al crear: todo ticket nuevo inicia como abierto");
    else if (!ESTADOS.includes(estado)) errores.push(`estado debe ser: ${ESTADOS.join(", ")}`);
    else datos.estado = estado;
  }

  if (respuesta !== undefined) {
    if (!parcial) errores.push("respuesta no se envía al crear");
    else if (respuesta !== null && !textoValido(respuesta, 1, 2000)) errores.push("respuesta debe tener entre 1 y 2000 caracteres");
    else datos.respuesta = respuesta ? respuesta.trim() : null;
  }

  return { errores, datos };
}
