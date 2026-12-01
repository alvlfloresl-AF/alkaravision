export function setupMenu(button, navbar) {
  const icon = button.querySelector("i")
  button.addEventListener("click", () => {
    const abierto = navbar.classList.toggle("open")
    icon.classList.toggle("fa-bars", !abierto)
    icon.classList.toggle("fa-xmark", abierto)
  })
}