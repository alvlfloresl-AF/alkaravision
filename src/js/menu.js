export function setupMenu(button, navbar) {
    if (!button || !navbar) return;

    const icon = button.querySelector("i");
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", () => {
        const abierto = navbar.classList.toggle("open");
        if (icon) {
            icon.classList.toggle("fa-bars", !abierto);
            icon.classList.toggle("fa-xmark", abierto);
        }
        button.setAttribute("aria-expanded", String(abierto));
    });
}
