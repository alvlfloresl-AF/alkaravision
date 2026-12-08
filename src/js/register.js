import { registrarCliente, iniciarSesion, inicializarDatos } from "./auth.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s]{8,15}$/;

export function setupRegisterForm(form) {
    if (!form) return;

    const mensaje = form.querySelector("#registerMessage");
    const campos = [...form.querySelectorAll("input[name], select[name]")];
    const valor = (nombre) => form.elements[nombre].value.trim();

    const reglas = {
        nombre: () => (valor("nombre").length < 3 ? "Ingresa tu nombre completo." : ""),
        email: () => (!valor("email") ? "Ingresa tu correo electrónico." : !EMAIL_REGEX.test(valor("email")) ? "Ingresa un correo válido." : ""),
        telefono: () => (!PHONE_REGEX.test(valor("telefono")) ? "Ingresa un teléfono válido (8 a 15 dígitos)." : ""),
        comunidad: () => (!valor("comunidad") ? "Selecciona tu comunidad." : ""),
        direccion: () => (valor("direccion").length < 5 ? "Ingresa una dirección o referencia." : ""),
        plan: () => (!valor("plan") ? "Selecciona un plan." : ""),
        password: () => (form.elements.password.value.length < 8 ? "La contraseña debe tener al menos 8 caracteres." : ""),
        confirmar: () => (form.elements.confirmar.value !== form.elements.password.value ? "Las contraseñas no coinciden." : ""),
        terminos: () => (!form.elements.terminos.checked ? "Debes aceptar para continuar." : ""),
    };

    const validar = (campo) => {
        const regla = reglas[campo.name];
        const error = form.querySelector(`#${campo.id}Error`);
        if (!regla || !error) return true;
        const texto = regla();
        error.textContent = texto;
        campo.setAttribute("aria-invalid", String(Boolean(texto)));
        return !texto;
    };

    campos.forEach((campo) => {
        const evento = campo.type === "checkbox" || campo.tagName === "SELECT" ? "change" : "input";
        campo.addEventListener(evento, () => {
            validar(campo);
            if (campo.name === "password" && form.elements.confirmar.value) validar(form.elements.confirmar);
            mensaje.textContent = "";
        });
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        mensaje.textContent = "";
        mensaje.className = "login-message";

        if (!campos.map(validar).every(Boolean)) {
            mensaje.textContent = "Revisa los campos marcados antes de continuar.";
            return;
        }

        try {
            await inicializarDatos();
            const usuario = await registrarCliente({
                nombre: valor("nombre"),
                email: valor("email"),
                telefono: valor("telefono"),
                comunidad: valor("comunidad"),
                direccion: valor("direccion"),
                plan: valor("plan"),
                password: form.elements.password.value,
            });
            iniciarSesion(usuario);
            mensaje.textContent = "¡Cuenta creada! Redirigiendo a tu panel...";
            mensaje.classList.add("is-success");
            setTimeout(() => { window.location.href = "dashboard.html"; }, 900);
        } catch (error) {
            mensaje.textContent = error.message || "No se pudo completar el registro.";
        }
    });
}
