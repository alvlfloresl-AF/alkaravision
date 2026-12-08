// Tabla y diálogo para atender solicitudes (usado por empleados y administrador).
import { crear, badge, fechaCorta, tipoEstadoTicket } from "./dom.js";
import { actualizarTicket, ESTADOS_TICKET } from "./tickets.js";

export function renderTablaTickets(tbody, tickets, usuarios, onAtender) {
    if (!tickets.length) {
        tbody.replaceChildren(
            crear("tr", {}, crear("td", { colspan: 7, class: "empty-row", text: "No hay solicitudes para mostrar." })),
        );
        return;
    }

    tbody.replaceChildren(
        ...tickets.map((t) => {
            const cliente = usuarios.find((u) => u.id === t.clienteId);
            const contacto = cliente ? `${cliente.telefono} · ${cliente.comunidad}` : "Cliente eliminado";
            return crear(
                "tr",
                {},
                crear("td", { text: fechaCorta(t.creado) }),
                crear("td", {}, crear("strong", { text: t.clienteNombre }), crear("small", { class: "cell-sub", text: contacto })),
                crear("td", { text: t.tipo }),
                crear("td", { class: "ticket-desc" }, t.descripcion, t.nota ? crear("small", { class: "cell-sub", text: `Nota: ${t.nota}` }) : null),
                crear("td", {}, badge(t.estado, tipoEstadoTicket[t.estado])),
                crear("td", { text: t.atendidoPor || "—" }),
                crear("td", {}, crear("button", { type: "button", class: "btn-sm", text: "Atender", onclick: () => onAtender(t, cliente) })),
            );
        }),
    );
}

export function crearDialogoTicket(atendidoPor, onGuardado) {
    let actual = null;

    const resumen = crear("p", { class: "modal-sub" });
    const descripcion = crear("p", { class: "modal-quote" });
    const contacto = crear("p", { class: "modal-sub" });
    const estado = crear("select", { id: "ticketEstado" }, ESTADOS_TICKET.map((e) => crear("option", { text: e })));
    const nota = crear("textarea", { id: "ticketNota", rows: 3, maxlength: 300, placeholder: "Qué se hizo o qué falta por hacer" });

    const form = crear(
        "form",
        {
            method: "dialog",
            onsubmit: (e) => {
                e.preventDefault();
                actualizarTicket(actual.id, {
                    estado: estado.value,
                    nota: nota.value.trim(),
                    atendidoPor,
                    actualizado: new Date().toISOString(),
                });
                dialogo.close();
                onGuardado();
            },
        },
        crear("h2", { id: "ticketTitulo", text: "Atender solicitud" }),
        resumen,
        descripcion,
        contacto,
        crear("div", { class: "form-group" }, crear("label", { for: "ticketEstado", text: "Estado" }), estado),
        crear("div", { class: "form-group" }, crear("label", { for: "ticketNota", text: "Nota para el cliente / equipo" }), nota),
        crear(
            "div",
            { class: "modal-actions" },
            crear("button", { type: "button", class: "btn-sm outline", text: "Cancelar", onclick: () => dialogo.close() }),
            crear("button", { type: "submit", class: "btn-sm", text: "Guardar" }),
        ),
    );

    const dialogo = crear("dialog", { class: "modal", "aria-labelledby": "ticketTitulo" }, form);
    document.body.append(dialogo);

    return (ticket, cliente) => {
        actual = ticket;
        resumen.textContent = `${ticket.clienteNombre} · ${ticket.tipo}`;
        descripcion.textContent = ticket.descripcion;
        contacto.textContent = cliente ? `Contacto: ${cliente.telefono} · ${cliente.direccion}, ${cliente.comunidad}` : "";
        estado.value = ticket.estado;
        nota.value = ticket.nota ?? "";
        dialogo.showModal();
    };
}
