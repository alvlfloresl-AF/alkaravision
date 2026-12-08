import { validarCredenciales, iniciarSesion, usuarioActual, inicializarDatos, rutaPorRol } from "./auth.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function setupLoginForm(form) {
    if (!form) return;

    const actual = usuarioActual();
    if (actual) {
        window.location.replace(rutaPorRol(actual.rol));
        return;
    }

    const email = form.querySelector("#email");
    const password = form.querySelector("#password");
    const toggle = form.querySelector("#togglePassword");
    const recordar = form.querySelector("#remember");
    const message = form.querySelector("#loginMessage");
    const emailError = form.querySelector("#emailError");
    const passwordError = form.querySelector("#passwordError");

    if (!email || !password || !toggle || !message || !emailError || !passwordError) return;

    toggle.addEventListener("click", () => {
        const mostrar = password.type === "password";
        password.type = mostrar ? "text" : "password";
        toggle.querySelector("i").className = mostrar ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
        toggle.setAttribute("aria-label", mostrar ? "Ocultar contraseña" : "Mostrar contraseña");
        toggle.setAttribute("aria-pressed", String(mostrar));
    });

    email.addEventListener("input", () => { emailError.textContent = ""; message.textContent = ""; });
    password.addEventListener("input", () => { passwordError.textContent = ""; message.textContent = ""; });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        emailError.textContent = "";
        passwordError.textContent = "";
        message.textContent = "";
        message.classList.remove("is-success");

        const identificador = email.value.trim();
        let valido = true;

        if (!identificador) {
            emailError.textContent = "Ingresa tu correo o usuario.";
            valido = false;
        } else if (identificador.includes("@") && !EMAIL_REGEX.test(identificador)) {
            emailError.textContent = "Ingresa un correo electrónico válido.";
            valido = false;
        }

        if (!password.value.trim()) {
            passwordError.textContent = "Ingresa tu contraseña.";
            valido = false;
        }

        if (!valido) return;

        try {
            await inicializarDatos();
            const usuario = await validarCredenciales(identificador, password.value);
            if (!usuario) {
                message.textContent = "Usuario o contraseña incorrectos. ¿Eres cliente nuevo? Regístrate primero.";
                return;
            }
            iniciarSesion(usuario, recordar?.checked);
            message.textContent = "Acceso correcto. Redirigiendo...";
            message.classList.add("is-success");
            window.location.href = rutaPorRol(usuario.rol);
        } catch {
            message.textContent = "No se pudo iniciar sesión. Intenta de nuevo.";
        }
    });
}
