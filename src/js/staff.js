// Panel limitado del empleado: solo ve y atiende solicitudes de ayuda.
import { requerirRol, inicializarDatos, obtenerUsuarios, cerrarSesion, ROLES } from "./auth.js";
import { obtenerTickets, ESTADOS_TICKET } from "./tickets.js";
import { renderTablaTickets, crearDialogoTicket } from "./tickets-ui.js";

export async function setupStaff() {
    const app = document.getElementById("staffApp");
    if (!app) return;

    await inicializarDatos();
    const empleado = requerirRol([ROLES.EMPLEADO]);
    if (!empleado) return;

    document.getElementById("staffNombre").textContent = empleado.nombre;

    const tbody = document.getElementById("ticketsBody");
    const filtro = document.getElementById("filtroEstado");
    const busqueda = document.getElementById("busqueda");

    const atender = crearDialogoTicket(empleado.nombre, () => refrescar());

    function refrescar() {
        const todos = obtenerTickets();
        const conteo = (e) => todos.filter((t) => t.estado === e).length;

        document.getElementById("statTotal").textContent = todos.length;
        ESTADOS_TICKET.forEach((e, i) => {
            document.getElementById(`statEstado${i}`).textContent = conteo(e);
        });

        const q = busqueda.value.trim().toLowerCase();
        const visibles = todos.filter(
            (t) =>
                (!filtro.value || t.estado === filtro.value) &&
                (!q || `${t.clienteNombre} ${t.tipo} ${t.descripcion}`.toLowerCase().includes(q)),
        );
        renderTablaTickets(tbody, visibles, obtenerUsuarios(), atender);
    }

    filtro.addEventListener("change", refrescar);
    busqueda.addEventListener("input", refrescar);
    document.getElementById("logoutButton").addEventListener("click", () => {
        cerrarSesion();
        window.location.href = "login.html";
    });

    refrescar();
}
