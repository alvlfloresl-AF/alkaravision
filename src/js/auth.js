// Usuarios, roles y sesión. Demostración sin backend: todo vive en localStorage.
const USERS_KEY = "alkaravision_users";
const SESSION_KEY = "alkaravision_session";

export const ROLES = { CLIENTE: "cliente", EMPLEADO: "empleado", ADMIN: "admin" };
export const PLANES = ["Internet Residencial", "Internet + Cable", "Internet para Negocios"];
export const ESTADOS_CLIENTE = ["Pendiente", "Activo", "Suspendido"];

// Cuentas que se crean automáticamente la primera vez que se abre el sitio.
const CUENTAS_POR_DEFECTO = [
    { rol: ROLES.EMPLEADO, nombre: "AlessAgur", usuario: "AlessAgur", password: "Admin123!" },
    { rol: ROLES.ADMIN, nombre: "Administrador", usuario: "admin", password: "Admin2026!" },
];

const uid = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

export function mesRelativo(delta = 0) {
    const d = new Date();
    const f = new Date(d.getFullYear(), d.getMonth() + delta, 1);
    return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`;
}
export const mesActual = () => mesRelativo(0);

function leer(storage, key, defecto) {
    try {
        const valor = storage.getItem(key);
        return valor ? JSON.parse(valor) : defecto;
    } catch {
        return defecto;
    }
}

export async function hashPassword(texto) {
    const datos = new TextEncoder().encode(`alkaravision:${texto}`);
    const buffer = await crypto.subtle.digest("SHA-256", datos);
    return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const normalizar = (u) => ({
    ...u,
    rol: u.rol ?? ROLES.CLIENTE,
    estado: ESTADOS_CLIENTE.includes(u.estado) ? u.estado : "Pendiente",
    pagos: u.pagos ?? [],
});

export const obtenerUsuarios = () => leer(localStorage, USERS_KEY, []).map(normalizar);
function guardarUsuarios(usuarios) {
    try {
        localStorage.setItem(USERS_KEY, JSON.stringify(usuarios));
    } catch {
        throw new Error("No se pudo guardar la información en el navegador.");
    }
}

export function buscarPorIdentificador(identificador) {
    const id = String(identificador).trim().toLowerCase();
    return obtenerUsuarios().find((u) => u.email?.toLowerCase() === id || u.usuario?.toLowerCase() === id);
}

export async function crearUsuario({ password, ...datos }) {
    const identificador = datos.email ?? datos.usuario;
    if (buscarPorIdentificador(identificador)) {
        throw new Error(datos.email ? "Ya existe una cuenta con ese correo." : "Ese nombre de usuario ya existe.");
    }
    const usuario = {
        id: uid(),
        creado: new Date().toISOString(),
        pagos: [],
        ...datos,
        email: datos.email?.trim().toLowerCase(),
        passwordHash: await hashPassword(password),
    };
    guardarUsuarios([...obtenerUsuarios(), usuario]);
    return usuario;
}

export const registrarCliente = (datos) =>
    crearUsuario({
        ...datos,
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
        direccion: datos.direccion.trim(),
        rol: ROLES.CLIENTE,
        estado: "Pendiente",
    });

export const crearEmpleado = ({ nombre, usuario, password }) =>
    crearUsuario({ rol: ROLES.EMPLEADO, nombre: nombre.trim(), usuario: usuario.trim(), password });

let promesaInicial = null;
export function inicializarDatos() {
    promesaInicial ??= (async () => {
        for (const cuenta of CUENTAS_POR_DEFECTO) {
            if (!buscarPorIdentificador(cuenta.usuario)) await crearUsuario(cuenta);
        }
    })();
    return promesaInicial;
}

export async function validarCredenciales(identificador, password) {
    const usuario = buscarPorIdentificador(identificador);
    if (!usuario) return null;
    return (await hashPassword(password)) === usuario.passwordHash ? usuario : null;
}

export function actualizarUsuario(id, cambios) {
    guardarUsuarios(obtenerUsuarios().map((u) => (u.id === id ? { ...u, ...cambios } : u)));
}

export function eliminarUsuario(id) {
    guardarUsuarios(obtenerUsuarios().filter((u) => u.id !== id));
}

export async function restablecerPassword(id, password) {
    actualizarUsuario(id, { passwordHash: await hashPassword(password) });
}

export function registrarPago(id, { mes, monto }) {
    const usuario = obtenerUsuarios().find((u) => u.id === id);
    if (!usuario) throw new Error("Cliente no encontrado.");
    if (usuario.pagos.some((p) => p.mes === mes)) throw new Error("Ya hay un pago registrado para ese mes.");
    const pago = { id: uid(), mes, monto: Number(monto), fecha: new Date().toISOString() };
    actualizarUsuario(id, { pagos: [...usuario.pagos, pago] });
    return pago;
}

export const estadoPago = (usuario) =>
    usuario.pagos.some((p) => p.mes === mesActual()) ? "Al día" : "Pendiente";

export const ultimoPago = (usuario) =>
    [...usuario.pagos].sort((a, b) => b.mes.localeCompare(a.mes))[0] ?? null;

// ---- Sesión ----
export function iniciarSesion(usuario, recordar = false) {
    cerrarSesion();
    (recordar ? localStorage : sessionStorage).setItem(SESSION_KEY, usuario.id);
}

export function cerrarSesion() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
}

export function usuarioActual() {
    const id = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
    return id ? (obtenerUsuarios().find((u) => u.id === id) ?? null) : null;
}

export const rutaPorRol = (rol) =>
    ({ [ROLES.ADMIN]: "admin.html", [ROLES.EMPLEADO]: "empleado.html" })[rol] ?? "dashboard.html";

// Protege una página: devuelve el usuario o redirige (sin sesión → login, otro rol → su panel).
export function requerirRol(rolesPermitidos) {
    const usuario = usuarioActual();
    if (!usuario) {
        window.location.replace("login.html");
        return null;
    }
    if (!rolesPermitidos.includes(usuario.rol)) {
        window.location.replace(rutaPorRol(usuario.rol));
        return null;
    }
    return usuario;
}
