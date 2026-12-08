// Utilidades para construir HTML de forma segura (sin innerHTML con datos del usuario).
export function crear(tag, props = {}, ...hijos) {
    const el = document.createElement(tag);
    for (const [clave, valor] of Object.entries(props)) {
        if (valor == null || valor === false) continue;
        if (clave === "class") el.className = valor;
        else if (clave === "text") el.textContent = valor;
        else if (clave.startsWith("on")) el.addEventListener(clave.slice(2).toLowerCase(), valor);
        else el.setAttribute(clave, valor === true ? "" : valor);
    }
    hijos.flat().forEach((h) => {
        if (h != null && h !== false) el.append(h instanceof Node ? h : document.createTextNode(String(h)));
    });
    return el;
}

export const fechaCorta = (iso) =>
    new Date(iso).toLocaleDateString("es-HN", { day: "numeric", month: "short", year: "numeric" });

export const dinero = (n) =>
    `L ${Number(n).toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const mesTexto = (ym) => {
    const [anio, mes] = ym.split("-").map(Number);
    return new Date(anio, mes - 1, 1).toLocaleDateString("es-HN", { month: "long", year: "numeric" });
};

export const badge = (texto, tipo) => crear("span", { class: `badge badge-${tipo}`, text: texto });

export const tipoEstadoCliente = { Activo: "ok", Pendiente: "warn", Suspendido: "bad" };
export const tipoEstadoTicket = { Pendiente: "warn", "En proceso": "info", Resuelta: "ok" };

export function mostrarEstado(el, texto, tipo = "ok") {
    if (!el) return;
    el.textContent = texto;
    el.className = `panel-status is-${tipo}`;
}
