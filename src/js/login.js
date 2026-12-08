const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function setupLoginForm(form) {
    if (!form) return;

    const email = form.querySelector("#email");
    const password = form.querySelector("#password");
    const toggle = form.querySelector("#togglePassword");
    const message = form.querySelector("#loginMessage");
    const emailError = form.querySelector("#emailError");
    const passwordError = form.querySelector("#passwordError");

    if (!email || !password || !toggle || !message || !emailError || !passwordError) return;

    toggle.addEventListener("click", () => {
        const mostrar = password.type === "password";
        password.type = mostrar ? "text" : "password";
        toggle.querySelector("i").className = mostrar
            ? "fa-regular fa-eye-slash"
            : "fa-regular fa-eye";
        toggle.setAttribute("aria-label", mostrar ? "Ocultar contraseña" : "Mostrar contraseña");
        toggle.setAttribute("aria-pressed", String(mostrar));
    });

    email.addEventListener("input", () => {
        emailError.textContent = "";
        message.textContent = "";
    });

    password.addEventListener("input", () => {
        passwordError.textContent = "";
        message.textContent = "";
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        emailError.textContent = "";
        passwordError.textContent = "";
        message.textContent = "";
        message.style.color = "";

        const emailValue = email.value.trim();
        let valido = true;

        if (!emailValue) {
            emailError.textContent = "Ingresa tu correo electrónico.";
            valido = false;
        } else if (!EMAIL_REGEX.test(emailValue)) {
            emailError.textContent = "Ingresa un correo electrónico válido.";
            valido = false;
        }

        if (!password.value.trim()) {
            passwordError.textContent = "Ingresa tu contraseña.";
            valido = false;
        }

        if (!valido) return;

        message.textContent = "Los datos son válidos. Falta conectar el sistema de autenticación.";
        message.style.color = "#0787cc";
    });
}
