const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s]{8,15}$/;

const reglas = {
    nombre: (v) => (v.length < 3 ? "Ingresa tu nombre completo." : ""),
    email: (v) => (!v ? "Ingresa tu correo electrónico." : !EMAIL_REGEX.test(v) ? "Ingresa un correo electrónico válido." : ""),
    telefono: (v) => (v && !PHONE_REGEX.test(v) ? "Ingresa un teléfono válido (8 a 15 dígitos)." : ""),
    interes: (v) => (!v ? "Selecciona un tema de interés." : ""),
    mensaje: (v) => (v.length < 10 ? "El mensaje debe tener al menos 10 caracteres." : ""),
};

export function setupContactForm(form) {
    if (!form) return;

    const estado = form.querySelector("#contactMessage");

    const validarCampo = (campo) => {
        const regla = reglas[campo.name];
        const error = form.querySelector(`#${campo.id}Error`);
        if (!regla || !error) return true;
        const texto = regla(campo.value.trim());
        error.textContent = texto;
        campo.setAttribute("aria-invalid", String(Boolean(texto)));
        return !texto;
    };

    const campos = [...form.querySelectorAll("input[name], select[name], textarea[name]")];

    campos.forEach((campo) => {
        campo.addEventListener("input", () => {
            validarCampo(campo);
            if (estado) estado.textContent = "";
        });
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const valido = campos.map(validarCampo).every(Boolean);
        if (!estado) return;

        if (!valido) {
            estado.textContent = "Revisa los campos marcados antes de enviar.";
            estado.className = "login-message is-error";
            return;
        }

        const { nombre, interes, mensaje } = Object.fromEntries(new FormData(form));
        const texto = `Hola, soy ${nombre.trim()}. Me interesa: ${interes}. ${mensaje.trim()}`;
        window.open(`https://wa.me/50499999999?text=${encodeURIComponent(texto)}`, "_blank", "noopener");

        estado.textContent = "¡Gracias! Abrimos WhatsApp para continuar tu consulta.";
        estado.className = "login-message is-success";
        form.reset();
    });
}
