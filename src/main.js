import "./less/style.less";
import { setupMenu } from "./js/menu.js";
import { setupLoginForm } from "./js/login.js";
import { setupContactForm } from "./js/contact.js";

setupMenu(document.querySelector(".menu"), document.querySelector(".navbar"));
setupLoginForm(document.querySelector("#loginForm"));
setupContactForm(document.querySelector("#contactForm"));
