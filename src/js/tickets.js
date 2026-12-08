// Solicitudes de ayuda de los clientes.
const TICKETS_KEY = "alkaravision_tickets";

export const TIPOS_TICKET = [
    "Problemas de internet",
    "Televisión por cable",
    "Cambio de plan",
    "Facturación y pagos",
    "Otra consulta",
];
export const ESTADOS_TICKET = ["Pendiente", "En proceso", "Resuelta"];

export function obtenerTickets() {
    try {
        const orden = Object.fromEntries(ESTADOS_TICKET.map((e, i) => [e, i]));
        return JSON.parse(localStorage.getItem(TICKETS_KEY) ?? "[]").sort(
            (a, b) => orden[a.estado] - orden[b.estado] || b.creado.localeCompare(a.creado),
        );
    } catch {
        return [];
    }
}

function guardar(tickets) {
    try {
        localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    } catch {
        throw new Error("No se pudo guardar la solicitud en el navegador.");
    }
}

export function crearTicket({ cliente, tipo, descripcion, estado = "Pendiente", nota = "", creado }) {
    const ticket = {
        id: crypto.randomUUID?.() ?? `${Date.now()}${Math.random().toString(36).slice(2)}`,
        clienteId: cliente.id,
        clienteNombre: cliente.nombre,
        tipo,
        descripcion: descripcion.trim(),
        estado,
        nota,
        atendidoPor: "",
        creado: creado ?? new Date().toISOString(),
    };
    guardar([...obtenerTickets(), ticket]);
    return ticket;
}

export function actualizarTicket(id, cambios) {
    guardar(obtenerTickets().map((t) => (t.id === id ? { ...t, ...cambios } : t)));
}

export function eliminarTicketsDe(idsClientes) {
    guardar(obtenerTickets().filter((t) => !idsClientes.includes(t.clienteId)));
}
