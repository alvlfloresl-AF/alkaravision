document.addEventListener("DOMContentLoaded", () => {
    const faqItems = document.querySelectorAll(".faq-item");
  
    faqItems.forEach((item) => {
      const btn = item.querySelector(".faq-question");
      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("active");
  
        faqItems.forEach((other) => {
          other.classList.remove("active");
          other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        });
  
        if (!isOpen) {
          item.classList.add("active");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  
    const botonesContratar = document.querySelectorAll(".btn-contratar");
  
    botonesContratar.forEach((boton) => {
      boton.addEventListener("click", () => {
        const plan = boton.dataset.plan;
        const precio = boton.dataset.precio;
  
        console.log(`Plan seleccionado: ${plan} - L ${precio}`);
        window.location.href = `/contacto.html?plan=${encodeURIComponent(plan)}`;
      });
    });
  });