// Panel del administrador: clientes, pagos, solicitudes y empleados.
import {
    requerirRol, inicializarDatos, obtenerUsuarios, actualizarUsuario, registrarPago, estadoPago, ultimoPago,
    crearEmpleado, crearUsuario, eliminarUsuario, restablecerPassword, cerrarSesion, mesActual, mesRelativo,
    ROLES, PLANES, ESTADOS_CLIENTE,
} from "./auth.js";
import { obtenerTickets, crearTicket, eliminarTicketsDe, ESTADOS_TICKET } from "./tickets.js";
import { renderTablaTickets, crearDialogoTicket } from "./tickets-ui.js";
import { crear, badge, fechaCorta, dinero, mesTexto, mostrarEstado, tipoEstadoCliente } from "./dom.js";

const USUARIO_REGEX = /^[A-Za-z0-9_.-]{4,20}$/;

export async function setupAdmin() {
    const app = document.getElementById("adminApp");
    if (!app) return;

    await inicializarDatos();
    const admin = requerirRol([ROLES.ADMIN]);
    if (!admin) return;

    const $ = (id) => document.getElementById(id);
    const estado = $("adminStatus");
    const clientesBody = $("clientesBody");
    const empleadosBody = $("empleadosBody");
    const ticketsBody = $("ticketsBody");

    // ---------- pestañas ----------
    const pestanas = [...app.querySelectorAll("[role=tab]")];
    pestanas.forEach((tab) =>
        tab.addEventListener("click", () => {
            pestanas.forEach((t) => {
                const activa = t === tab;
                t.setAttribute("aria-selected", String(activa));
                $(t.getAttribute("aria-controls")).hidden = !activa;
            });
        }),
    );

    // ---------- diálogos ----------
    document.querySelectorAll("dialog [data-close]").forEach((b) =>
        b.addEventListener("click", () => b.closest("dialog").close()),
    );
    const atenderTicket = crearDialogoTicket(`${admin.nombre} (admin)`, () => refrescar());

    let clienteSeleccionado = null;
    let empleadoSeleccionado = null;

    function abrirPago(cliente) {
        clienteSeleccionado = cliente;
        $("pagoCliente").textContent = `${cliente.nombre} · ${cliente.plan}`;
        $("pagoMes").value = mesActual();
        $("pagoMonto").value = "";
        $("pagoError").textContent = "";
        $("dlgPago").showModal();
    }

    function abrirEditar(cliente) {
        clienteSeleccionado = cliente;
        $("editarCliente").textContent = `${cliente.nombre} · ${cliente.email}`;
        $("editarPlan").value = cliente.plan;
        $("editarEstado").value = cliente.estado;
        $("dlgEditar").showModal();
    }

    $("formPago").addEventListener("submit", (e) => {
        e.preventDefault();
        const monto = Number($("pagoMonto").value);
        if (!$("pagoMes").value) return ($("pagoError").textContent = "Selecciona el mes.");
        if (!(monto > 0)) return ($("pagoError").textContent = "Ingresa un monto mayor a 0.");
        try {
            registrarPago(clienteSeleccionado.id, { mes: $("pagoMes").value, monto });
            $("dlgPago").close();
            mostrarEstado(estado, `Pago de ${dinero(monto)} registrado para ${clienteSeleccionado.nombre}.`);
            refrescar();
        } catch (error) {
            $("pagoError").textContent = error.message;
        }
    });

    $("formEditar").addEventListener("submit", (e) => {
        e.preventDefault();
        try {
            actualizarUsuario(clienteSeleccionado.id, { plan: $("editarPlan").value, estado: $("editarEstado").value });
            mostrarEstado(estado, `Datos de ${clienteSeleccionado.nombre} actualizados.`);
            refrescar();
        } catch (error) {
            mostrarEstado(estado, error.message, "error");
        }
        $("dlgEditar").close();
    });

    $("formPass").addEventListener("submit", async (e) => {
        e.preventDefault();
        const nueva = $("nuevaPass").value;
        if (nueva.length < 8) return ($("passError").textContent = "Mínimo 8 caracteres.");
        await restablecerPassword(empleadoSeleccionado.id, nueva);
        $("dlgPass").close();
        mostrarEstado(estado, `Contraseña de ${empleadoSeleccionado.usuario} actualizada.`);
    });

    // ---------- crear empleado ----------
    $("formEmpleado").addEventListener("submit", async (e) => {
        e.preventDefault();
        const error = $("empleadoError");
        const nombre = $("empNombre").value.trim();
        const usuario = $("empUsuario").value.trim();
        const password = $("empPassword").value;
        error.textContent = "";

        if (nombre.length < 3) return (error.textContent = "Ingresa el nombre del empleado.");
        if (!USUARIO_REGEX.test(usuario)) return (error.textContent = "Usuario de 4 a 20 caracteres (letras, números, . _ -).");
        if (password.length < 8) return (error.textContent = "La contraseña debe tener al menos 8 caracteres.");

        try {
            await crearEmpleado({ nombre, usuario, password });
            e.target.reset();
            mostrarEstado(estado, `Empleado ${usuario} creado. Ya puede iniciar sesión.`);
            refrescar();
        } catch (err) {
            error.textContent = err.message;
        }
    });

    // ---------- datos de ejemplo ----------
    $("cargarDemo").addEventListener("click", async () => {
        if (obtenerUsuarios().some((u) => u.demo)) return mostrarEstado(estado, "Los datos de ejemplo ya están cargados.", "error");
        await cargarDemo();
        mostrarEstado(estado, "Se cargaron 6 clientes de ejemplo (contraseña: Cliente123!).");
        refrescar();
    });

    $("borrarDemo").addEventListener("click", () => {
        const ids = obtenerUsuarios().filter((u) => u.demo).map((u) => u.id);
        ids.forEach(eliminarUsuario);
        eliminarTicketsDe(ids);
        mostrarEstado(estado, `Se eliminaron ${ids.length} clientes de ejemplo.`);
        refrescar();
    });

    $("logoutButton").addEventListener("click", () => {
        cerrarSesion();
        window.location.href = "login.html";
    });

    // ---------- renderizado ----------
    function renderEstadisticas(clientes, tickets) {
        const activos = clientes.filter((c) => c.estado === "Activo");
        const alDia = activos.filter((c) => estadoPago(c) === "Al día").length;
        const ingresos = clientes.flatMap((c) => c.pagos).filter((p) => p.mes === mesActual()).reduce((s, p) => s + p.monto, 0);

        $("statClientes").textContent = clientes.length;
        $("statActivos").textContent = activos.length;
        $("statPendientes").textContent = clientes.filter((c) => c.estado === "Pendiente").length;
        $("statSuspendidos").textContent = clientes.filter((c) => c.estado === "Suspendido").length;
        $("statAlDia").textContent = `${alDia} de ${activos.length}`;
        $("statIngresos").textContent = dinero(ingresos);
        $("statAbiertas").textContent = tickets.filter((t) => t.estado !== "Resuelta").length;
        $("mesActualTexto").textContent = mesTexto(mesActual());
    }

    function renderClientes(clientes) {
        const q = $("busquedaCliente").value.trim().toLowerCase();
        const fe = $("filtroEstadoCliente").value;
        const fp = $("filtroPago").value;

        const visibles = clientes.filter(
            (c) =>
                (!fe || c.estado === fe) &&
                (!fp || estadoPago(c) === fp) &&
                (!q || `${c.nombre} ${c.email} ${c.comunidad}`.toLowerCase().includes(q)),
        );

        if (!visibles.length) {
            clientesBody.replaceChildren(crear("tr", {}, crear("td", { colspan: 7, class: "empty-row", text: "No hay clientes para mostrar." })));
            return;
        }

        clientesBody.replaceChildren(
            ...visibles.map((c) => {
                const pago = estadoPago(c);
                const ultimo = ultimoPago(c);
                return crear(
                    "tr",
                    {},
                    crear("td", {}, crear("strong", { text: c.nombre }), crear("small", { class: "cell-sub", text: c.email })),
                    crear("td", { text: c.comunidad }),
                    crear("td", { text: c.plan }),
                    crear("td", {}, badge(c.estado, tipoEstadoCliente[c.estado])),
                    crear("td", {}, badge(pago, pago === "Al día" ? "ok" : "warn")),
                    crear("td", { text: ultimo ? `${dinero(ultimo.monto)} (${mesTexto(ultimo.mes)})` : "Sin pagos" }),
                    crear(
                        "td",
                        { class: "row-actions" },
                        crear("button", { type: "button", class: "btn-sm", text: "Registrar pago", onclick: () => abrirPago(c) }),
                        crear("button", { type: "button", class: "btn-sm outline", text: "Editar", onclick: () => abrirEditar(c) }),
                    ),
                );
            }),
        );
    }

    function renderEmpleados(empleados) {
        if (!empleados.length) {
            empleadosBody.replaceChildren(crear("tr", {}, crear("td", { colspan: 4, class: "empty-row", text: "Aún no hay empleados." })));
            return;
        }
        empleadosBody.replaceChildren(
            ...empleados.map((emp) =>
                crear(
                    "tr",
                    {},
                    crear("td", { text: emp.nombre }),
                    crear("td", { text: emp.usuario }),
                    crear("td", { text: fechaCorta(emp.creado) }),
                    crear(
                        "td",
                        { class: "row-actions" },
                        crear("button", {
                            type: "button", class: "btn-sm outline", text: "Cambiar contraseña",
                            onclick: () => {
                                empleadoSeleccionado = emp;
                                $("passUsuario").textContent = emp.usuario;
                                $("nuevaPass").value = "";
                                $("passError").textContent = "";
                                $("dlgPass").showModal();
                            },
                        }),
                        crear("button", {
                            type: "button", class: "btn-sm danger", text: "Eliminar",
                            onclick: () => {
                                if (!window.confirm(`¿Eliminar al empleado ${emp.usuario}?`)) return;
                                eliminarUsuario(emp.id);
                                mostrarEstado(estado, `Empleado ${emp.usuario} eliminado.`);
                                refrescar();
                            },
                        }),
                    ),
                ),
            ),
        );
    }

    function refrescar() {
        const usuarios = obtenerUsuarios();
        const clientes = usuarios.filter((u) => u.rol === ROLES.CLIENTE);
        const tickets = obtenerTickets();

        renderEstadisticas(clientes, tickets);
        renderClientes(clientes);
        renderEmpleados(usuarios.filter((u) => u.rol === ROLES.EMPLEADO));

        const fe = $("filtroTicket").value;
        renderTablaTickets(ticketsBody, tickets.filter((t) => !fe || t.estado === fe), usuarios, atenderTicket);
    }

    ["busquedaCliente", "filtroEstadoCliente", "filtroPago", "filtroTicket"].forEach((id) =>
        $(id).addEventListener(id === "busquedaCliente" ? "input" : "change", refrescar),
    );

    // opciones de los selectores
    $("editarPlan").replaceChildren(...PLANES.map((p) => crear("option", { text: p })));
    $("editarEstado").replaceChildren(...ESTADOS_CLIENTE.map((e) => crear("option", { text: e })));
    $("filtroEstadoCliente").append(...ESTADOS_CLIENTE.map((e) => crear("option", { text: e })));
    $("filtroTicket").append(...ESTADOS_TICKET.map((e) => crear("option", { text: e })));

    refrescar();
}

async function cargarDemo() {
    const base = [
        ["María Fernández", "San Lucas", 0, "Activo", [0, -1, -2], 450],
        ["José Martínez", "Morolica", 1, "Activo", [-1, -2], 650],
        ["Karla Reyes", "Yauyupe", 0, "Activo", [0, -1], 450],
        ["Carlos Mejía", "Maraita", 2, "Suspendido", [-3], 900],
        ["Dilcia Ordóñez", "Mandasta", 1, "Pendiente", [], 650],
        ["Wilmer Castillo", "San Antonio de Flores", 2, "Activo", [0], 900],
    ];

    const clientes = [];
    for (const [i, [nombre, comunidad, plan, estado, meses, monto]] of base.entries()) {
        const cliente = await crearUsuario({
            rol: ROLES.CLIENTE, nombre, email: `cliente${i + 1}@ejemplo.com`, telefono: `9${i}00-10${i}${i}`,
            comunidad, direccion: "Barrio El Centro", plan: PLANES[plan], estado, demo: true, password: "Cliente123!",
        });
        meses.forEach((delta) => registrarPago(cliente.id, { mes: mesRelativo(delta), monto }));
        clientes.push(cliente);
    }

    crearTicket({ cliente: clientes[0], tipo: "Problemas de internet", descripcion: "La señal se corta por las noches desde hace tres días." });
    crearTicket({ cliente: clientes[1], tipo: "Cambio de plan", descripcion: "Quiero cambiar al plan Internet + Cable.", estado: "En proceso", nota: "Se coordinará visita técnica." });
    crearTicket({ cliente: clientes[2], tipo: "Televisión por cable", descripcion: "Varios canales no se ven.", estado: "Resuelta", nota: "Se reinició el decodificador." });
    crearTicket({ cliente: clientes[3], tipo: "Facturación y pagos", descripcion: "Necesito saber el saldo pendiente de mi cuenta." });
}
