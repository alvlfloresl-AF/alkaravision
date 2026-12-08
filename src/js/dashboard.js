import { requerirRol, cerrarSesion, estadoPago, ROLES } from "./auth.js";
import { obtenerTickets, crearTicket, TIPOS_TICKET } from "./tickets.js";
import { crear, badge, fechaCorta, mostrarEstado, tipoEstadoCliente, tipoEstadoTicket } from "./dom.js";

const poner = (id, texto) => {
    const el = document.getElementById(id);
    if (el) el.textContent = texto || "-";
};

export function setupDashboard() {
    if (!document.getElementById("dashNombre")) return;

    const usuario = requerirRol([ROLES.CLIENTE]);
    if (!usuario) return;

    poner("dashNombre", usuario.nombre.split(" ")[0]);
    poner("statPlan", usuario.plan);
    poner("statComunidad", usuario.comunidad);
    poner("statFecha", fechaCorta(usuario.creado));
    poner("datoNombre", usuario.nombre);
    poner("datoEmail", usuario.email);
    poner("datoTelefono", usuario.telefono);
    poner("datoDireccion", `${usuario.direccion}, ${usuario.comunidad}`);

    const pago = estadoPago(usuario);
    document.getElementById("statEstado").replaceChildren(badge(usuario.estado, tipoEstadoCliente[usuario.estado]));
    document.getElementById("statPago").replaceChildren(badge(pago, pago === "Al día" ? "ok" : "warn"));

    // ---- solicitudes de ayuda ----
    const tipo = document.getElementById("ayudaTipo");
    const detalle = document.getElementById("ayudaDetalle");
    const tipoError = document.getElementById("ayudaTipoError");
    const detalleError = document.getElementById("ayudaDetalleError");
    const mensaje = document.getElementById("ayudaMessage");
    const lista = document.getElementById("misSolicitudes");

    tipo.append(...TIPOS_TICKET.map((t) => crear("option", { text: t })));

    const pintarSolicitudes = () => {
        const mias = obtenerTickets().filter((t) => t.clienteId === usuario.id);
        if (!mias.length) {
            lista.replaceChildren(crear("p", { class: "empty-row", text: "Aún no has enviado solicitudes." }));
            return;
        }
        lista.replaceChildren(
            ...mias.map((t) =>
                crear(
                    "article",
                    { class: "ticket-item" },
                    crear("div", { class: "ticket-item-head" }, crear("strong", { text: t.tipo }), badge(t.estado, tipoEstadoTicket[t.estado])),
                    crear("p", { text: t.descripcion }),
                    t.nota ? crear("p", { class: "ticket-note", text: `Respuesta del equipo: ${t.nota}` }) : null,
                    crear("small", { class: "cell-sub", text: `Enviada el ${fechaCorta(t.creado)}` }),
                ),
            ),
        );
    };

    document.getElementById("ayudaForm").addEventListener("submit", (event) => {
        event.preventDefault();
        tipoError.textContent = tipo.value ? "" : "Selecciona el tipo de solicitud.";
        detalleError.textContent = detalle.value.trim().length < 10 ? "Describe tu solicitud (mínimo 10 caracteres)." : "";
        if (tipoError.textContent || detalleError.textContent) return;

        try {
            crearTicket({ cliente: usuario, tipo: tipo.value, descripcion: detalle.value });
            event.target.reset();
            mostrarEstado(mensaje, "Solicitud enviada. Nuestro equipo la atenderá pronto.");
            pintarSolicitudes();
        } catch (error) {
            mostrarEstado(mensaje, error.message, "error");
        }
    });

    document.getElementById("logoutButton").addEventListener("click", () => {
        cerrarSesion();
        window.location.href = "login.html";
    });

    pintarSolicitudes();
}
