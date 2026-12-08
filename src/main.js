import "./less/style.less";
import { setupMenu } from "./js/menu.js";
import { setupLoginForm } from "./js/login.js";
import { setupRegisterForm } from "./js/register.js";
import { setupDashboard } from "./js/dashboard.js";
import { setupStaff } from "./js/staff.js";
import { setupAdmin } from "./js/admin.js";
import { setupContactForm } from "./js/contact.js";
import { usuarioActual, rutaPorRol } from "./js/auth.js";

setupMenu(document.querySelector(".menu"), document.querySelector(".navbar"));
setupLoginForm(document.querySelector("#loginForm"));
setupRegisterForm(document.querySelector("#registerForm"));
setupDashboard();
setupStaff();
setupAdmin();
setupContactForm(document.querySelector("#contactForm"));

// El icono de usuario del header lleva al panel que corresponde al rol
const enlaceUsuario = document.querySelector(".acciones .login");
const sesion = usuarioActual();
if (enlaceUsuario && sesion) {
    enlaceUsuario.href = rutaPorRol(sesion.rol);
    enlaceUsuario.setAttribute("aria-label", "Mi panel");
}
